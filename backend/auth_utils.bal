import ballerina/http;
import ballerina/jwt;
import ballerina/log;

function extractUser(http:Request req) returns AuthenticatedUser|http:Unauthorized {
    string|error authHeader = req.getHeader("Authorization");
    if authHeader is error {
        return <http:Unauthorized>{body: {message: "Missing Authorization header"}};
    }

    if !authHeader.startsWith("Bearer ") || authHeader.substring(7).trim() == "" {
        return <http:Unauthorized>{body: {message: "A Bearer token is required"}};
    }
    string token = authHeader.substring(7).trim();

    jwt:ValidatorConfig config = {
        issuer: asgardeoIssuer,
        audience: asgardeoClientId,
        signatureConfig: {
            jwksConfig: {
                url: asgardeoJwksUrl
            }
        }
    };

    jwt:Payload|error payload = jwt:validate(token, config);
    if payload is error {
        log:printError("JWT validation failed", payload);
        return <http:Unauthorized>{body: {message: "Invalid or expired token"}};
    }

    return userFromPayload(payload);
}

// Custom JWT claims are top-level fields of Payload, not a customClaims object.
function userFromPayload(jwt:Payload payload) returns AuthenticatedUser|http:Unauthorized {
    string sub = payload.sub ?: "";
    if sub == "" || payload.exp is () {
        return <http:Unauthorized>{body: {message: "Token must include subject and expiration"}};
    }
    anydata emailClaim = payload["email"];
    anydata nameClaim = payload["given_name"];
    string? email = emailClaim is string ? emailClaim : ();
    string? name = nameClaim is string ? nameClaim : ();
    string role = "student";
    anydata rolesClaim = payload["application_roles"];
    if rolesClaim is anydata[] {
        foreach anydata claim in rolesClaim {
            if claim is string && claim == "admin" {
                role = "admin";
                break;
            }
        }
    }
    return {sub, email, name, role};
}

function requireAdmin(AuthenticatedUser user) returns http:Forbidden? {
    if user.role != "admin" {
        return <http:Forbidden>{body: {message: "Admin access required"}};
    }
    return ();
}

function requireOwner(AuthenticatedUser user, string resourceOwnerId) returns http:Forbidden? {
    if user.sub != resourceOwnerId && user.role != "admin" {
        return <http:Forbidden>{body: {message: "You can only modify your own resources"}};
    }
    return ();
}
