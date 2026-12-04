import ballerina/http;
import ballerina/log;
import ballerina/sql;
import ballerinax/postgresql;
import ballerinax/postgresql.driver as _;

// ============================================
// CONFIGURABLE VARIABLES (from Config.toml)
// ============================================
configurable string asgardeoJwksUrl = ?;
configurable string asgardeoIssuer = ?;
configurable string asgardeoClientId = ?;

configurable string dbHost = ?;
configurable int dbPort = ?;
configurable string dbName = ?;
configurable string dbUser = ?;
configurable string dbPassword = ?;

configurable string supabaseUrl = ?;
configurable string supabaseServiceRoleKey = ?;
configurable string storageBucket = ?;

configurable string geminiApiKey = ?;
configurable string geminiModel = "gemini-3.6-flash";
configurable string[] browserOrigins = ["http://localhost:3000"];

// ============================================
// DATABASE CONNECTION POOL
// ============================================
final postgresql:Client dbClient = check createDatabaseClient();

function createDatabaseClient() returns postgresql:Client|error {
    return new (
        host = dbHost,
        port = dbPort,
        database = dbName,
        username = dbUser,
        password = dbPassword,
        connectionPool = {
            maxOpenConnections: 10,
            minIdleConnections: 2
        },
        options = {
            ssl: {
                mode: postgresql:REQUIRE
            }
        }
    );
}

// ============================================
// HTTP LISTENER
// ============================================
listener http:Listener httpListener = new (8080);

@http:ServiceConfig {
    cors: {
        allowOrigins: browserOrigins,
        allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowHeaders: ["Authorization", "Content-Type"],
        allowCredentials: true,
        maxAge: 3600
    }
}
service /api on httpListener {

    function init() {
        log:printInfo("NeuroNotes backend started on port 8080");
    }

    // ==========================================
    // HEALTH CHECK
    // ==========================================
    resource function get health() returns json {
        return {status: "healthy", 'service: "neuronotes-backend"};
    }

    // ==========================================
    // USER ENDPOINTS
    // ==========================================

    resource function get users/me(http:Request req)
            returns json|http:Unauthorized|http:NotFound|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error user = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );

        if user is sql:NoRowsError {
            return <http:NotFound>{body: {message: "User profile not found. Please complete setup."}};
        }
        if user is sql:Error {
            log:printError("DB error in users/me", user);
            return <http:InternalServerError>{body: {message: "Database error"}};
        }

        if user.role != authUser.role {
            _ = check dbClient->execute(`UPDATE users SET role = ${authUser.role} WHERE id = ${authUser.sub}`);
            user.role = authUser.role;
        }
        json stats = check getUserStats(authUser.sub);
        json activity = check getUserActivityList(authUser.sub, 20);
        json achievements = getUserAchievements(user.karma);

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            karma: user.karma,
            badges: user.badges,
            role: user.role,
            university: user.university,
            school: user.school,
            major: user.major,
            year: user.year,
            grade: user.grade,
            interests: user.interests,
            saved_material_ids: user.saved_material_ids,
            joined_at: user.joined_at,
            stats,
            recentActivity: activity,
            achievements
        };
    }

    resource function get users/leaderboard(http:Request req, int 'limit = 20, string? university = ())
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User[]|error users;
        if university is string && university != "" {
            users = from var row in dbClient->query(
                `SELECT id, name, email, karma, badges, role, university, school, major,
                        year, grade, interests, saved_material_ids, joined_at::text
                 FROM users WHERE university = ${university}
                 ORDER BY karma DESC LIMIT ${'limit}`,
                User
                )
                select row;
        } else {
            users = from var row in dbClient->query(
                `SELECT id, name, email, karma, badges, role, university, school, major,
                        year, grade, interests, saved_material_ids, joined_at::text
                 FROM users ORDER BY karma DESC LIMIT ${'limit}`,
                User
                )
                select row;
        }

        if users is error {
            log:printError("Leaderboard query failed", users);
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return users.toJson();
    }

    resource function get users/universities(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        UniversityRanking[]|error rankings = from var row in dbClient->query(
            `SELECT university AS name,
                    SUM(karma)::INTEGER AS score,
                    COUNT(*)::INTEGER AS students
             FROM users
             WHERE university IS NOT NULL AND university != ''
             GROUP BY university
             ORDER BY score DESC
             LIMIT 10`,
            UniversityRanking
            )
            select row;

        if rankings is error {
            log:printError("University rankings failed", rankings);
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return rankings.toJson();
    }

    resource function get users/[string userId](http:Request req)
            returns json|http:Unauthorized|http:NotFound|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error user = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${userId}`
        );

        if user is sql:NoRowsError {
            return <http:NotFound>{body: {message: "User not found"}};
        }
        if user is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return user.toJson();
    }

    resource function post users(http:Request req, @http:Payload CreateUserRequest body)
            returns json|http:Unauthorized|http:Conflict|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error existing = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );
        if existing is User {
            return <http:Conflict>{body: {message: "User profile already exists"}};
        }

        string[] interestsArr = body.interests ?: [];
        _ = check dbClient->execute(
            `INSERT INTO users (id, name, email, role, university, school, major, year, grade, interests)
             VALUES (${authUser.sub}, ${body.name}, ${authUser.email},
                     ${authUser.role}, ${body.university ?: ""}, ${body.school ?: ""},
                     ${body.major ?: ""}, ${body.year ?: ""}, ${body.grade ?: ""},
                     ${interestsArr})`
        );

        User|sql:Error created = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );
        if created is User {
            return created.toJson();
        }
        return <http:InternalServerError>{body: {message: "Failed to create user"}};
    }

    resource function put users/[string userId](http:Request req, @http:Payload UpdateUserRequest body)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        http:Forbidden? forbidden = requireOwner(authUser, userId);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        _ = check dbClient->execute(
            `UPDATE users SET
                name = COALESCE(${body.name}, name),
                university = COALESCE(${body.university}, university),
                school = COALESCE(${body.school}, school),
                major = COALESCE(${body.major}, major),
                year = COALESCE(${body.year}, year),
                grade = COALESCE(${body.grade}, grade),
                interests = COALESCE(${body.interests}, interests)
             WHERE id = ${userId}`
        );

        return {message: "Profile updated"};
    }

    resource function get users/[string userId]/'year\-review(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check getYearReviewStats(userId);
    }

    resource function get users/[string userId]/saved(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string[] saved_material_ids;|}|sql:Error row = dbClient->queryRow(
            `SELECT saved_material_ids FROM users WHERE id = ${userId}`
        );

        if row is record {|string[] saved_material_ids;|} {
            return row.saved_material_ids.toJson();
        }
        return [].toJson();
    }

    resource function post users/[string userId]/saved/[string materialId](http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        http:Forbidden? forbidden = requireOwner(authUser, userId);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        record {|boolean is_saved;|} saved = check dbClient->queryRow(
            `UPDATE users SET saved_material_ids = CASE
                WHEN ${materialId} = ANY(COALESCE(saved_material_ids, ARRAY[]::text[]))
                    THEN array_remove(saved_material_ids, ${materialId})
                ELSE array_append(COALESCE(saved_material_ids, ARRAY[]::text[]), ${materialId})
             END
             WHERE id = ${userId}
             RETURNING ${materialId} = ANY(saved_material_ids) AS is_saved`
        );
        return saved.toJson();
    }

    resource function get users/[string userId]/activity(http:Request req, int 'limit = 20)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check getUserActivityList(userId, 'limit);
    }

    // ==========================================
    // MATERIAL ENDPOINTS
    // ==========================================

    resource function get materials(http:Request req, int 'limit = 50)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        Material[]|error materials = from var row in dbClient->query(
            `SELECT id::text, title, subject, description, tags, author_id, author_name,
                    author_university, author_role, file_type, download_url, storage_path,
                    upvotes, views, downloads, rating, rating_count, extracted_content,
                    content, upvoted_by, upload_date::text, created_at::text
             FROM materials ORDER BY created_at DESC LIMIT ${'limit}`,
            Material
            )
            select row;

        if materials is error {
            log:printError("Failed to fetch materials", materials);
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return materials.toJson();
    }

    resource function get materials/[string id](http:Request req)
            returns json|http:Unauthorized|http:NotFound|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        Material|sql:Error mat = dbClient->queryRow(
            `SELECT id::text, title, subject, description, tags, author_id, author_name,
                    author_university, author_role, file_type, download_url, storage_path,
                    upvotes, views, downloads, rating, rating_count, extracted_content,
                    content, upvoted_by, upload_date::text, created_at::text
             FROM materials WHERE id = ${id}::uuid`
        );
        if mat is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Material not found"}};
        }
        if mat is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return mat.toJson();
    }

    resource function post materials(http:Request req, @http:Payload CreateMaterialRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error author = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );
        if author is sql:Error {
            return <http:InternalServerError>{body: {message: "User profile not found"}};
        }

        record {|string id;|}|sql:Error newMat = dbClient->queryRow(
            `INSERT INTO materials
                (title, subject, description, tags, author_id, author_name,
                 author_university, author_role, file_type, download_url,
                 storage_path, extracted_content)
             VALUES (${body.title}, ${body.subject}, ${body.description ?: ""},
                     ${body.tags}, ${authUser.sub}, ${author.name},
                     ${author.university ?: ""}, ${author.role},
                     ${body.file_type}, ${body.download_url},
                     ${body.storage_path}, ${body.extracted_text ?: ""})
             RETURNING id::text`
        );

        if newMat is sql:Error {
            log:printError("Failed to create material", newMat);
            return <http:InternalServerError>{body: {message: "Failed to create material"}};
        }

        string materialId = newMat.id;

        _ = check dbClient->execute(
            `UPDATE users SET karma = karma + 150 WHERE id = ${authUser.sub}`
        );

        _ = check logActivity(authUser.sub, "upload", "Uploaded " + body.title, body.subject, materialId);

        Material|sql:Error created = dbClient->queryRow(
            `SELECT id::text, title, subject, description, tags, author_id, author_name,
                    author_university, author_role, file_type, download_url, storage_path,
                    upvotes, views, downloads, rating, rating_count, extracted_content,
                    content, upvoted_by, upload_date::text, created_at::text
             FROM materials WHERE id = ${materialId}::uuid`
        );
        if created is Material {
            return created.toJson();
        }
        return {id: materialId, message: "Material created"};
    }

    resource function delete materials/[string id](http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:NotFound|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string author_id; string storage_path;|}|sql:Error mat = dbClient->queryRow(
            `SELECT author_id, storage_path FROM materials WHERE id = ${id}::uuid`
        );
        if mat is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Material not found"}};
        }
        if mat is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }

        http:Forbidden? forbidden = requireOwner(authUser, mat.author_id);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        error? storageErr = deleteFromStorage(mat.storage_path);
        if storageErr is error {
            log:printWarn("Failed to delete file from storage: " + storageErr.message());
        }

        _ = check dbClient->execute(`DELETE FROM materials WHERE id = ${id}::uuid`);
        _ = check dbClient->execute(
            `DELETE FROM activity_logs WHERE user_id = ${authUser.sub} AND related_id = ${id}`
        );

        return {message: "Material deleted"};
    }

    resource function post materials/[string id]/upvote(http:Request req)
            returns json|http:Unauthorized|http:NotFound|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string author_id;|}|sql:Error mat = dbClient->queryRow(
            `SELECT author_id FROM materials WHERE id = ${id}::uuid`
        );
        if mat is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Material not found"}};
        }
        if mat is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }

        // The vote and both karma awards are atomic; repeated requests are idempotent.
        _ = check dbClient->execute(
            `WITH vote AS (
                UPDATE materials SET upvotes = upvotes + 1,
                    upvoted_by = array_append(COALESCE(upvoted_by, ARRAY[]::text[]), ${authUser.sub})
                WHERE id = ${id}::uuid
                  AND NOT (${authUser.sub} = ANY(COALESCE(upvoted_by, ARRAY[]::text[])))
                RETURNING author_id
             )
             UPDATE users SET karma = karma + CASE WHEN id = ${authUser.sub} THEN 5 ELSE 20 END
             WHERE EXISTS (SELECT 1 FROM vote)
               AND (id = ${authUser.sub} OR id IN (SELECT author_id FROM vote))`
        );

        return {message: "Upvoted"};
    }

    resource function post materials/[string id]/rate(http:Request req, @http:Payload RateMaterialRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `INSERT INTO material_ratings (material_id, user_id, value)
             VALUES (${id}::uuid, ${authUser.sub}, ${body.rating})
             ON CONFLICT (material_id, user_id)
             DO UPDATE SET value = ${body.rating}, updated_at = NOW()`
        );

        _ = check dbClient->execute(
            `UPDATE materials SET
                rating = (SELECT AVG(value)::REAL FROM material_ratings WHERE material_id = ${id}::uuid),
                rating_count = (SELECT COUNT(*)::INTEGER FROM material_ratings WHERE material_id = ${id}::uuid)
             WHERE id = ${id}::uuid`
        );

        return {message: "Rated"};
    }

    resource function get materials/[string id]/rating(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|int value;|}|sql:Error row = dbClient->queryRow(
            `SELECT value FROM material_ratings
             WHERE material_id = ${id}::uuid AND user_id = ${authUser.sub}`
        );

        if row is record {|int value;|} {
            return {rating: row.value};
        }
        return {rating: ()};
    }

    resource function post materials/[string id]/view(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `UPDATE materials SET views = views + 1 WHERE id = ${id}::uuid`
        );
        return {message: "View counted"};
    }

    resource function post materials/[string id]/download(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `UPDATE materials SET downloads = downloads + 1 WHERE id = ${id}::uuid`
        );
        return {message: "Download counted"};
    }

    resource function get materials/[string id]/content(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string? extracted_content;|}|sql:Error row = dbClient->queryRow(
            `SELECT extracted_content FROM materials WHERE id = ${id}::uuid`
        );

        if row is record {|string? extracted_content;|} {
            return {content: row.extracted_content};
        }
        return {content: ()};
    }

    resource function put materials/[string id]/content(http:Request req, @http:Payload SaveContentRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `UPDATE materials SET extracted_content = ${body.content} WHERE id = ${id}::uuid`
        );
        return {message: "Content saved"};
    }

    // ==========================================
    // QUESTION & ANSWER ENDPOINTS
    // ==========================================

    resource function get questions(http:Request req, int 'limit = 50)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        Question[]|error questions = from var row in dbClient->query(
            `SELECT id::text, title, subject, description, bounty, type, author_id,
                    author_name, author_university, author_role, status, answer_count,
                    views, created_at::text, updated_at::text
             FROM questions ORDER BY created_at DESC LIMIT ${'limit}`,
            Question
            )
            select row;

        if questions is error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return questions.toJson();
    }

    resource function post questions(http:Request req, @http:Payload CreateQuestionRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error author = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );
        if author is sql:Error {
            return <http:InternalServerError>{body: {message: "User not found"}};
        }

        record {|string id;|}|sql:Error newQ = dbClient->queryRow(
            `INSERT INTO questions
                (title, subject, description, bounty, type, author_id,
                 author_name, author_university, author_role)
             VALUES (${body.title}, ${body.subject}, ${body.description ?: ""},
                     ${body.bounty}, ${body.'type}, ${authUser.sub},
                     ${author.name}, ${author.university ?: ""}, ${author.role})
             RETURNING id::text`
        );

        if newQ is sql:Error {
            return <http:InternalServerError>{body: {message: "Failed to create question"}};
        }

        _ = check logActivity(authUser.sub, "question", "Asked: " + body.title,
                truncateStr(body.description ?: "", 50), newQ.id);

        Question|sql:Error created = dbClient->queryRow(
            `SELECT id::text, title, subject, description, bounty, type, author_id,
                    author_name, author_university, author_role, status, answer_count,
                    views, created_at::text, updated_at::text
             FROM questions WHERE id = ${newQ.id}::uuid`
        );
        if created is Question {
            return created.toJson();
        }
        return {id: newQ.id, message: "Question created"};
    }

    resource function delete questions/[string id](http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:NotFound|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string author_id;|}|sql:Error q = dbClient->queryRow(
            `SELECT author_id FROM questions WHERE id = ${id}::uuid`
        );
        if q is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Question not found"}};
        }
        if q is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }

        http:Forbidden? forbidden = requireOwner(authUser, q.author_id);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        _ = check dbClient->execute(`DELETE FROM questions WHERE id = ${id}::uuid`);
        _ = check dbClient->execute(
            `DELETE FROM activity_logs WHERE user_id = ${authUser.sub} AND related_id = ${id}`
        );

        return {message: "Question deleted"};
    }

    resource function post questions/[string id]/view(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `UPDATE questions SET views = views + 1 WHERE id = ${id}::uuid`
        );
        return {message: "View counted"};
    }

    resource function get questions/[string qId]/answers(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        Answer[]|error answers = from var row in dbClient->query(
            `SELECT id::text, question_id::text, content, type, file_url, author_id,
                    author_name, author_role, upvotes, is_accepted, created_at::text
             FROM answers WHERE question_id = ${qId}::uuid
             ORDER BY is_accepted DESC, upvotes DESC, created_at ASC`,
            Answer
            )
            select row;

        if answers is error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return answers.toJson();
    }

    resource function post questions/[string qId]/answers(http:Request req, @http:Payload CreateAnswerRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        User|sql:Error author = dbClient->queryRow(
            `SELECT id, name, email, karma, badges, role, university, school, major,
                    year, grade, interests, saved_material_ids, joined_at::text
             FROM users WHERE id = ${authUser.sub}`
        );
        if author is sql:Error {
            return <http:InternalServerError>{body: {message: "User not found"}};
        }

        record {|string id;|}|sql:Error newA = dbClient->queryRow(
            `INSERT INTO answers (question_id, content, author_id, author_name, author_role)
             VALUES (${qId}::uuid, ${body.content}, ${authUser.sub},
                     ${author.name}, ${author.role})
             RETURNING id::text`
        );

        if newA is sql:Error {
            return <http:InternalServerError>{body: {message: "Failed to post answer"}};
        }

        _ = check dbClient->execute(
            `UPDATE questions SET answer_count = answer_count + 1, updated_at = NOW()
             WHERE id = ${qId}::uuid`
        );

        _ = check logActivity(authUser.sub, "answer", "Answered a question",
                truncateStr(body.content, 50), newA.id);

        Answer|sql:Error created = dbClient->queryRow(
            `SELECT id::text, question_id::text, content, type, file_url, author_id,
                    author_name, author_role, upvotes, is_accepted, created_at::text
             FROM answers WHERE id = ${newA.id}::uuid`
        );
        if created is Answer {
            return created.toJson();
        }
        return {id: newA.id, message: "Answer posted"};
    }

    resource function delete questions/[string qId]/answers/[string aId](http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:NotFound|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string author_id;|}|sql:Error a = dbClient->queryRow(
            `SELECT author_id FROM answers WHERE id = ${aId}::uuid AND question_id = ${qId}::uuid`
        );
        if a is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Answer not found"}};
        }
        if a is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }

        http:Forbidden? forbidden = requireOwner(authUser, a.author_id);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        _ = check dbClient->execute(`DELETE FROM answers WHERE id = ${aId}::uuid`);
        _ = check dbClient->execute(
            `UPDATE questions SET answer_count = GREATEST(answer_count - 1, 0), updated_at = NOW()
             WHERE id = ${qId}::uuid`
        );
        _ = check dbClient->execute(
            `DELETE FROM activity_logs WHERE user_id = ${authUser.sub} AND related_id = ${aId}`
        );

        return {message: "Answer deleted"};
    }

    resource function post questions/[string qId]/answers/[string aId]/upvote(http:Request req)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        _ = check dbClient->execute(
            `UPDATE answers SET upvotes = upvotes + 1
             WHERE id = ${aId}::uuid AND question_id = ${qId}::uuid`
        );
        return {message: "Upvoted"};
    }

    resource function post questions/[string qId]/answers/[string aId]/accept(http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:NotFound|http:Conflict|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string author_id; string status;|}|sql:Error q = dbClient->queryRow(
            `SELECT author_id, status FROM questions WHERE id = ${qId}::uuid`
        );
        if q is sql:NoRowsError {
            return <http:NotFound>{body: {message: "Question not found"}};
        }
        if q is sql:Error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        http:Forbidden? forbidden = requireOwner(authUser, q.author_id);
        if forbidden is http:Forbidden {
            return forbidden;
        }
        if q.status != "open" {
            return <http:Conflict>{body: {message: "Question is already solved"}};
        }

        // Lock the question and accept a matching answer in the same SQL statement.
        // A missing answer must never mark a question as fulfilled.
        sql:ExecutionResult result = check dbClient->execute(
            `WITH eligible AS (
                SELECT id FROM questions WHERE id = ${qId}::uuid AND status = 'open' FOR UPDATE
             ), accepted AS (
                UPDATE answers SET is_accepted = TRUE
                WHERE id = ${aId}::uuid AND question_id IN (SELECT id FROM eligible)
                RETURNING question_id
             )
             UPDATE questions SET status = 'fulfilled', updated_at = NOW()
             WHERE id IN (SELECT question_id FROM accepted)`
        );
        if result.affectedRowCount == 0 {
            return <http:NotFound>{body: {message: "Answer not found or question already solved"}};
        }
        return {message: "Answer accepted"};
    }

    // ==========================================
    // REPORT ENDPOINTS
    // ==========================================

    resource function post reports(http:Request req, @http:Payload SubmitReportRequest body)
            returns json|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        record {|string name;|}|sql:Error reporter = dbClient->queryRow(
            `SELECT name FROM users WHERE id = ${authUser.sub}`
        );
        string reporterName = reporter is record {|string name;|} ? reporter.name : "Unknown";

        record {|string id;|}|sql:Error newReport = dbClient->queryRow(
            `INSERT INTO reports
                (target_id, target_type, target_content, reported_author_id,
                 reported_author_name, reporter_id, reporter_name, reason, description)
             VALUES (${body.target_id}, ${body.target_type}, ${body.target_content ?: ""},
                     ${body.reported_author_id}, ${body.reported_author_name},
                     ${authUser.sub}, ${reporterName}, ${body.reason}, ${body.description ?: ""})
             RETURNING id::text`
        );

        if newReport is record {|string id;|} {
            return {id: newReport.id, message: "Report submitted"};
        }
        return <http:InternalServerError>{body: {message: "Failed to submit report"}};
    }

    resource function get reports(http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }
        http:Forbidden? forbidden = requireAdmin(authUser);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        Report[]|error reports = from var row in dbClient->query(
            `SELECT id::text, target_id, target_type, target_content, reported_author_id,
                    reported_author_name, reporter_id, reporter_name, reason, description,
                    status, created_at::text
             FROM reports ORDER BY created_at DESC`,
            Report
            )
            select row;

        if reports is error {
            return <http:InternalServerError>{body: {message: "Database error"}};
        }
        return reports.toJson();
    }

    resource function put reports/[string id]/status(http:Request req, @http:Payload UpdateReportStatusRequest body)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }
        http:Forbidden? forbidden = requireAdmin(authUser);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        _ = check dbClient->execute(
            `UPDATE reports SET status = ${body.status} WHERE id = ${id}::uuid`
        );
        return {message: "Report status updated"};
    }

    resource function post reports/[string id]/'delete\-content(http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }
        http:Forbidden? forbidden = requireAdmin(authUser);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        Report|sql:Error report = dbClient->queryRow(
            `SELECT id::text, target_id, target_type, target_content, reported_author_id,
                    reported_author_name, reporter_id, reporter_name, reason, description,
                    status, created_at::text
             FROM reports WHERE id = ${id}::uuid`
        );
        if report is sql:Error {
            return <http:InternalServerError>{body: {message: "Report not found"}};
        }

        if report.target_type == "material" {
            _ = check dbClient->execute(
                `DELETE FROM materials WHERE id = ${report.target_id}::uuid`
            );
        } else if report.target_type == "question" {
            _ = check dbClient->execute(
                `DELETE FROM questions WHERE id = ${report.target_id}::uuid`
            );
        } else if report.target_type == "answer" {
            _ = check dbClient->execute(
                `DELETE FROM answers WHERE id = ${report.target_id}::uuid`
            );
        }

        _ = check dbClient->execute(
            `UPDATE reports SET status = 'resolved' WHERE id = ${id}::uuid`
        );

        return {message: "Content deleted and report resolved"};
    }

    // ==========================================
    // ADMIN ENDPOINTS
    // ==========================================

    resource function get admin/stats(http:Request req)
            returns json|http:Unauthorized|http:Forbidden|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }
        http:Forbidden? forbidden = requireAdmin(authUser);
        if forbidden is http:Forbidden {
            return forbidden;
        }

        record {|int count;|}|sql:Error usersCount = dbClient->queryRow(`SELECT COUNT(*)::int AS count FROM users`);
        record {|int count;|}|sql:Error matsCount = dbClient->queryRow(`SELECT COUNT(*)::int AS count FROM materials`);
        record {|int count;|}|sql:Error qCount = dbClient->queryRow(`SELECT COUNT(*)::int AS count FROM questions`);
        record {|int count;|}|sql:Error rCount = dbClient->queryRow(`SELECT COUNT(*)::int AS count FROM reports`);

        return {
            users: usersCount is record {|int count;|} ? usersCount.count : 0,
            materials: matsCount is record {|int count;|} ? matsCount.count : 0,
            questions: qCount is record {|int count;|} ? qCount.count : 0,
            reports: rCount is record {|int count;|} ? rCount.count : 0
        };
    }

    // ==========================================
    // AI ENDPOINTS (Gemini Proxy)
    // ==========================================

    resource function post ai/chat(http:Request req, @http:Payload AIChatRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check geminiChat(body.message, body.context ?: "", body.history);
    }

    resource function post ai/search(http:Request req, @http:Payload AISearchRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check geminiSearch(body.query);
    }

    resource function post ai/flashcards(http:Request req, @http:Payload FlashcardRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check geminiFlashcards(body.content);
    }

    resource function post ai/'concept\-map(http:Request req, @http:Payload ConceptMapRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check geminiConceptMap(body.content, body.title);
    }

    resource function post ai/'analyze\-file(http:Request req, @http:Payload FileMetadataRequest body)
            returns json|http:Unauthorized|http:InternalServerError|error {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        return check geminiAnalyzeFile(body.filename);
    }

    // ==========================================
    // STORAGE ENDPOINTS (Supabase Signed URLs)
    // ==========================================

    resource function post storage/'upload\-url(http:Request req, @http:Payload UploadUrlRequest body)
            returns UploadUrlResponse|http:Unauthorized|http:InternalServerError {
        AuthenticatedUser|http:Unauthorized authUser = extractUser(req);
        if authUser is http:Unauthorized {
            return authUser;
        }

        UploadUrlResponse|error result = generateUploadUrl(authUser.sub, body.file_name, body.content_type);
        if result is error {
            log:printError("Failed to generate upload URL", result);
            return <http:InternalServerError>{body: {message: "Failed to generate upload URL"}};
        }
        return result;
    }
}
