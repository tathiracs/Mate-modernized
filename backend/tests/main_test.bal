import ballerina/http;
import ballerina/jwt;
import ballerina/test;
import ballerinax/postgresql;

// Authentication tests must not open a real database or use production credentials.
@test:Mock {functionName: "createDatabaseClient"}
function mockDatabaseClient() returns postgresql:Client|error {
    return test:mock(postgresql:Client);
}

@test:Config {}
function testMissingAndMalformedAuthorization() {
    http:Request req = new;
    test:assertTrue(extractUser(req) is http:Unauthorized);
    req.setHeader("Authorization", "Basic abc");
    test:assertTrue(extractUser(req) is http:Unauthorized);
    req.setHeader("Authorization", "Bearer ");
    test:assertTrue(extractUser(req) is http:Unauthorized);
}

@test:Config {}
function testTopLevelRoleAndProfileClaims() {
    jwt:Payload payload = {
        sub: "student-1",
        exp: 9999999999,
        "email": "student@example.test",
        "given_name": "Student",
        "application_roles": ["student", "admin"]
    };
    AuthenticatedUser|http:Unauthorized user = userFromPayload(payload);
    test:assertTrue(user is AuthenticatedUser);
    if user is AuthenticatedUser {
        test:assertEquals(user.sub, "student-1");
        test:assertEquals(user.role, "admin");
        test:assertEquals(user.email, "student@example.test");
        test:assertEquals(user.name, "Student");
    }
}

@test:Config {}
function testClaimsFailClosed() {
    test:assertTrue(userFromPayload({sub: "", exp: 9999999999}) is http:Unauthorized);
    test:assertTrue(userFromPayload({sub: "student"}) is http:Unauthorized);
    AuthenticatedUser|http:Unauthorized user = userFromPayload({
                                                                   sub: "student",
                                                                   exp: 9999999999,
                                                                   "application_roles": "admin",
                                                                   "email": 42
                                                               });
    if user is AuthenticatedUser {
        test:assertEquals(user.role, "student");
        test:assertEquals(user.email, ());
    } else {
        test:assertFail("Expected student claims");
    }
}

@test:Config {}
function testOwnershipAndAdminGuards() {
    AuthenticatedUser student = {sub: "owner", "email": (), name: (), role: "student"};
    AuthenticatedUser admin = {sub: "admin", "email": (), name: (), role: "admin"};
    test:assertEquals(requireOwner(student, "owner"), ());
    test:assertTrue(requireOwner(student, "someone-else") is http:Forbidden);
    test:assertTrue(requireAdmin(student) is http:Forbidden);
    test:assertEquals(requireOwner(admin, "someone-else"), ());
    test:assertEquals(requireAdmin(admin), ());
}

@test:Config {}
function testGeminiResponses() returns error? {
    string text = check extractGeminiText({candidates: [{content: {parts: [{text: "Study answer"}]}}]});
    test:assertEquals(text, "Study answer");
    test:assertTrue(extractGeminiText({'error: {message: "Quota exceeded"}}) is error);
    test:assertTrue(extractGeminiText({candidates: []}) is error);
}

@test:Config {}
function testStoragePathEncoding() returns error? {
    test:assertEquals(check encodeStoragePath("uploads/student/notes #1.pdf"), "uploads/student/notes%20%231.pdf");
}

@test:Config {}
function testHealthAndAuthenticationBoundary() returns error? {
    http:Client apiClient = check new ("http://localhost:8080/api");
    http:Response health = check apiClient->get("/health");
    test:assertEquals(health.statusCode, 200);
    foreach string path in ["/users/me", "/users/leaderboard", "/users/universities", "/materials", "/questions", "/reports", "/admin/stats"] {
        http:Response response = check apiClient->get(path);
        test:assertEquals(response.statusCode, 401, msg = "Unauthenticated request should fail: " + path);
    }
}

@test:Config {}
function testStorageAuthenticationHeaders() {
    map<string> modern = storageRequestHeaders("sb_secret_test");
    test:assertEquals(modern["apikey"], "sb_secret_test");
    test:assertFalse(modern.hasKey("Authorization"));
    map<string> legacy = storageRequestHeaders("legacy-jwt");
    test:assertEquals(legacy["Authorization"], "Bearer legacy-jwt");
}

@test:Config {}
function testBrowserOriginConfiguration() returns error? {
    http:Client apiClient = check new ("http://localhost:8080/api");
    string allowed = "https://mate.example.test";
    http:Response preflight = check apiClient->options("/users/me", headers = {
        "Origin": allowed,
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "Authorization"
    });
    test:assertEquals(check preflight.getHeader("Access-Control-Allow-Origin"), allowed);

    http:Response unlisted = check apiClient->options("/users/me", headers = {
        "Origin": "https://unlisted.example.test",
        "Access-Control-Request-Method": "GET"
    });
    test:assertFalse(unlisted.hasHeader("Access-Control-Allow-Origin"));
}
