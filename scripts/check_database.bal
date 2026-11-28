import ballerina/io;
import ballerinax/postgresql;
import ballerinax/postgresql.driver as _;

configurable string dbHost = ?;
configurable int dbPort = ?;
configurable string dbName = ?;
configurable string dbUser = ?;
configurable string dbPassword = ?;

public function main() returns error? {
    postgresql:Client database = check new (host = dbHost, port = dbPort, database = dbName,
        username = dbUser, password = dbPassword,
        connectionPool = {maxOpenConnections: 1, minIdleConnections: 0},
        options = {ssl: {mode: postgresql:REQUIRE}, connectTimeout: 10}
    );
    map<string[]> expected = {
        "users": ["id", "name", "email", "karma", "badges", "role", "university", "school", "major", "year", "grade", "interests", "saved_material_ids", "joined_at"],
        "materials": ["id", "title", "subject", "description", "tags", "author_id", "author_name", "author_university", "author_role", "file_type", "download_url", "storage_path", "upvotes", "views", "downloads", "rating", "rating_count", "extracted_content", "content", "upvoted_by", "upload_date", "created_at"],
        "material_ratings": ["material_id", "user_id", "value", "updated_at"],
        "questions": ["id", "title", "subject", "description", "bounty", "type", "author_id", "author_name", "author_university", "author_role", "status", "answer_count", "views", "created_at", "updated_at"],
        "answers": ["id", "question_id", "content", "type", "file_url", "author_id", "author_name", "author_role", "upvotes", "is_accepted", "created_at"],
        "reports": ["id", "target_id", "target_type", "target_content", "reported_author_id", "reported_author_name", "reporter_id", "reporter_name", "reason", "description", "status", "created_at"],
        "activity_logs": ["id", "user_id", "type", "title", "details", "related_id", "created_at"],
        "groups": ["id", "name", "description", "member_count", "is_private", "theme_color", "created_at"]
    };
    foreach var [tableName, columns] in expected.entries() {
        record {|int count;|} result = check database->queryRow(
            `SELECT COUNT(*)::int AS count FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = ${tableName} AND column_name = ANY(${columns})`);
        if result.count != columns.length() {
            return error("Missing required database column");
        }
        record {|boolean enabled;|} rls = check database->queryRow(
            `SELECT relrowsecurity AS enabled FROM pg_class
             JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
             WHERE pg_namespace.nspname = 'public' AND pg_class.relname = ${tableName}`);
        if !rls.enabled {
            return error("Row-level security is disabled");
        }
        io:println("PASS Schema ", tableName, ": expected columns and row-level security verified");
    }
    check database.close();
}
