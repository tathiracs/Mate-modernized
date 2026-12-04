import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after } from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const outputDir = await mkdtemp(join(tmpdir(), 'mate-api-tests-'));
after(() => rm(outputDir, { recursive: true, force: true }));
await build({
    stdin: { resolveDir: root, contents: `
        export * from './services/apiClient';
        export * as materials from './services/materialService';
        export * as users from './services/userService';
        export * as questions from './services/questionService';
        export * as ai from './services/geminiService';
        export * as reports from './services/reportService';
        export * as admin from './services/adminService';
        export * as activity from './services/activityService';
    ` },
    bundle: true, splitting: true, outdir: outputDir, outExtension: { '.js': '.mjs' }, format: 'esm', platform: 'node', packages: 'external',
    define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('https://api.test/') }
});
const services = await import(pathToFileURL(join(outputDir, 'stdin.mjs')).href);
const { api, ApiError, initApiClient, materials, users, questions, ai, reports, admin, activity } = services;
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; initApiClient(null); });
const reply = (body, status = 200) => new Response(status === 204 ? null : JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' }
});
function mockFetch(handler) {
    const calls = [];
    initApiClient(async () => 'test-access-token');
    globalThis.fetch = async (url, options = {}) => {
        const call = { url: String(url), ...options, json: options.body && typeof options.body === 'string' ? JSON.parse(options.body) : undefined };
        calls.push(call);
        return handler(call, calls.length - 1);
    };
    return calls;
}
const wireMaterial = {
    id: 'mat', title: 'Study notes', subject: 'Math', description: null, tags: ['notes'],
    author_id: 'student', author_name: 'Student', author_university: 'SLIIT', author_role: 'admin',
    file_type: 'pdf', storage_path: 'uploads/student/notes.pdf', download_url: 'https://storage.test/notes.pdf',
    upload_date: '2026-11-28T12:00:00Z', upvotes: 3, upvoted_by: ['reader'], rating_count: 2,
    extracted_content: 'Chapter one', downloads: 4
};

test('authenticated API uses a fresh token for each request and joins the base URL', async () => {
    const calls = mockFetch(() => reply({ ok: true }));
    let tokens = 0;
    initApiClient(async () => `token-${++tokens}`);
    await api.get('/api/materials');
    await api.post('/api/questions', { title: 'Test' });
    assert.equal(calls[0].url, 'https://api.test/api/materials');
    assert.equal(calls[0].headers.Authorization, 'Bearer token-1');
    assert.equal(calls[1].headers.Authorization, 'Bearer token-2');
    assert.deepEqual(calls[1].json, { title: 'Test' });
    assert.equal(calls[1].headers['Content-Type'], 'application/json');
});

test('uninitialized and empty-token clients fail before sending a request', async () => {
    const calls = mockFetch(() => reply({}));
    initApiClient(null);
    await assert.rejects(api.get('/api/users/me'), err => err instanceof ApiError && err.status === 401);
    initApiClient(async () => '');
    await assert.rejects(api.get('/api/users/me'), /sign in/);
    assert.equal(calls.length, 0);
});

test('the deployed API root replaces the local /api prefix', async () => {
    const calls = mockFetch(() => reply({}));
    globalThis.window = { mateConfig: { apiRootUrl: 'https://gateway.test/mate/v1/' } };
    try {
        await api.get('/api/users/me');
        assert.equal(calls[0].url, 'https://gateway.test/mate/v1/users/me');
        assert.equal(calls[0].headers.Authorization, 'Bearer test-access-token');
    } finally {
        delete globalThis.window;
    }
});

test('API preserves error status and server message for profile setup and forbidden actions', async () => {
    mockFetch(() => reply({ message: 'Profile missing' }, 404));
    await assert.rejects(api.get('/api/users/me'), err => err.status === 404 && err.message === 'Profile missing');
    mockFetch(() => new Response('Proxy failure', { status: 502, statusText: 'Bad Gateway' }));
    await assert.rejects(api.get('/api/materials'), err => err.status === 502 && err.message === 'Bad Gateway');
});

test('logout while a token is being retrieved prevents the pending request', async () => {
    const calls = mockFetch(() => reply({}));
    let resolveToken;
    initApiClient(() => new Promise(resolve => { resolveToken = resolve; }));
    const pending = api.get('/api/users/me');
    initApiClient(null);
    resolveToken('old-session-token');
    await assert.rejects(pending, err => err.status === 401);
    assert.equal(calls.length, 0);
});

test('a restarted auth setup cancels the stale profile load and lets the new load finish', async () => {
    const calls = mockFetch(() => reply({ id: 'student', name: 'Student' }));
    let resolveOldToken;
    initApiClient(() => new Promise(resolve => { resolveOldToken = resolve; }));
    const oldLoad = new AbortController();
    const pending = users.getEnhancedUserProfile(oldLoad.signal);

    initApiClient(null);
    oldLoad.abort();
    initApiClient(async () => 'restored-token');
    const restored = await users.getEnhancedUserProfile();
    resolveOldToken('old-token');

    await assert.rejects(pending, { name: 'AbortError' });
    assert.equal(restored.id, 'student');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].headers.Authorization, 'Bearer restored-token');
});

test('empty DELETE success is supported', async () => {
    const calls = mockFetch(() => reply(null, 204));
    assert.equal(await api.delete('/api/materials/mat'), undefined);
    assert.equal(calls[0].method, 'DELETE');
});

test('materials map database fields and restore the nested UI author', async () => {
    mockFetch(() => reply([wireMaterial]));
    const [material] = await materials.getMaterials();
    assert.equal(material.authorId, 'student');
    assert.equal(material.downloadUrl, wireMaterial.download_url);
    assert.equal(material.extractedContent, 'Chapter one');
    assert.deepEqual(material.upvotedBy, ['reader']);
    assert.equal(material.author.role, 'admin');
    assert.equal(material.author.name, 'Student');
    assert.equal(material.description, '');
    assert.equal(material.ratingCount, 2);
});

test('upload signs, sends bytes without the access token, and then creates the material', async () => {
    const calls = mockFetch((call, index) => {
        if (index === 0) return reply({ signed_url: 'https://storage.test/signed?token=upload-token', storage_path: 'uploads/student/notes.pdf', download_url: wireMaterial.download_url });
        if (index === 1) return reply({});
        return reply(wireMaterial);
    });
    const file = new File(['file bytes'], 'notes.pdf', { type: 'application/pdf' });
    const material = await materials.uploadMaterial(file, 'Study notes', 'Math', '', ['notes'], { id: 'untrusted-client-id' }, 'Extracted notes');
    assert.equal(calls.length, 3);
    assert.equal(calls[0].url, 'https://api.test/api/storage/upload-url');
    assert.deepEqual(calls[0].json, { file_name: 'notes.pdf', content_type: 'application/pdf' });
    assert.equal(calls[1].method, 'PUT');
    assert.equal(calls[1].body, file);
    assert.equal(calls[1].headers.Authorization, undefined);
    assert.equal(calls[2].json.extracted_text, 'Extracted notes');
    assert.equal(calls[2].json.author_id, undefined);
    assert.equal(material.id, 'mat');
});

test('rejected file uploads never create material records', async () => {
    const calls = mockFetch((call, index) => index === 0
        ? reply({ signed_url: 'https://storage.test/signed', storage_path: 'notes.pdf', download_url: 'https://storage.test/notes.pdf' })
        : reply({ message: 'Rejected' }, 403));
    await assert.rejects(materials.uploadMaterial(new File(['x'], 'notes.pdf'), 'Notes', 'Math', '', [], {}), /File upload failed/);
    assert.equal(calls.length, 2);
});

test('failed downloads do not increment the download counter', async () => {
    const calls = mockFetch(() => reply({}, 404));
    await assert.rejects(materials.downloadMaterial({ id: 'mat', downloadUrl: 'https://storage.test/missing' }), /File download failed/);
    assert.equal(calls.length, 1);
});

test('rating and extracted-content services preserve their scalar return contracts', async () => {
    mockFetch(call => reply(call.url.endsWith('/rating') ? { rating: 4 } : { content: 'Extracted text' }));
    assert.equal(await materials.getUserRating('mat', 'ignored'), 4);
    assert.equal(await materials.getExtractedContent('mat'), 'Extracted text');
});

test('profiles map dates and activity, while only 404 means no profile', async () => {
    mockFetch(() => reply({ id: 'student', name: 'Student', university: null, joined_at: '2026-11-28', recentActivity: [{ id: 'a', type: 'upload', title: 'Uploaded notes', created_at: '2026-11-28T12:00:00Z' }] }));
    const user = await users.getEnhancedUserProfile();
    assert.equal(user.joinedAt, '2026-11-28');
    assert.equal(user.university, '');
    assert.equal(user.recentActivity[0].karma, 150);
    assert.ok(user.recentActivity[0].time);
    mockFetch(() => reply({}, 404));
    assert.equal(await users.getUserProfile('student'), null);
    mockFetch(() => reply({ message: 'Database unavailable' }, 500));
    await assert.rejects(users.getUserProfile('student'), /Database unavailable/);
});

test('leaderboard query values and user IDs are encoded', async () => {
    const calls = mockFetch(() => reply([]));
    await users.getTopUsers(10, 'Arts & Science');
    const url = new URL(calls[0].url);
    assert.equal(url.searchParams.get('university'), 'Arts & Science');
    await users.getSavedMaterials('subject/with space');
    assert.ok(calls[1].url.includes('subject%2Fwith%20space'));
});

test('saved materials return the server boolean', async () => {
    mockFetch(() => reply({ is_saved: false }));
    assert.equal(await users.toggleSavedMaterial('student', 'mat'), false);
});

test('question and answer records map author and acceptance fields', async () => {
    mockFetch(call => reply(call.url.endsWith('/answers')
        ? [{ id: 'a', question_id: 'q', author_id: 'student', is_accepted: true, created_at: '2026-11-28' }]
        : [{ id: 'q', author_name: 'Student', answer_count: 1, updated_at: '2026-11-28' }]));
    assert.equal((await questions.getQuestions())[0].answerCount, 1);
    assert.equal((await questions.getAnswers('q'))[0].isAccepted, true);
});

test('Q&A mutations send content and rely on the server for identity', async () => {
    const calls = mockFetch(() => reply({ id: 'created' }));
    await questions.postQuestion('Title', 'Math', 'Details', 50, 'question', { id: 'forged' });
    await questions.postAnswer('q', 'Answer', { id: 'forged' });
    await questions.markAnswerAsAccepted('q', 'a');
    assert.deepEqual(calls[0].json, { title: 'Title', subject: 'Math', description: 'Details', bounty: 50, type: 'question' });
    assert.deepEqual(calls[1].json, { content: 'Answer' });
    assert.equal(calls[2].url, 'https://api.test/api/questions/q/answers/a/accept');
});

test('AI sends Gemini history through the backend without modifying generated keys', async () => {
    const calls = mockFetch(() => reply({ text: 'Answer', sources: [] }));
    const history = [{ role: 'user', parts: [{ text: 'Earlier question' }] }, { role: 'model', parts: [{ text: 'Earlier answer' }] }];
    const result = await ai.sendStudyBuddyMessage('Next question', 'Notes', history);
    assert.deepEqual(calls[0].json, { message: 'Next question', context: 'Notes', history });
    assert.equal(calls[0].url, 'https://api.test/api/ai/chat');
    assert.equal(result.text, 'Answer');
});

test('report submissions translate fields and omit client-supplied reporter identity', async () => {
    const calls = mockFetch(() => reply({ id: 'report' }));
    assert.equal(await reports.submitReport({ targetId: 'mat', targetType: 'material', reportedAuthorId: 'author', reportedAuthorName: 'Author', reporterId: 'forged', reporterName: 'Forged', reason: 'Spam' }), 'report');
    assert.equal(calls[0].json.target_id, 'mat');
    assert.equal(calls[0].json.reporter_id, undefined);
});

test('admin and activity responses are mapped for their existing views', async () => {
    mockFetch(call => reply(call.url.includes('/activity')
        ? [{ id: 'log', related_id: 'mat', created_at: '2026-11-28' }]
        : [{ id: 'report', target_id: 'mat', reported_author_name: 'Author', created_at: '2026-11-28' }]));
    assert.equal((await admin.getReports())[0].targetId, 'mat');
    assert.equal((await activity.getUserActivityLogs('student'))[0].relatedId, 'mat');
});
