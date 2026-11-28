import ballerina/http;
import ballerina/url;
import ballerina/uuid;

final http:Client storageClient = check new (supabaseUrl);

function storageRequestHeaders(string key = supabaseServiceRoleKey) returns map<string> {
    map<string> headers = {"apikey": key, "Content-Type": "application/json"};
    // Modern secret keys are API keys, not JWTs. Only legacy service-role JWTs use Bearer.
    if !key.startsWith("sb_secret_") {
        headers["Authorization"] = "Bearer " + key;
    }
    return headers;
}

function encodeStoragePath(string objectPath) returns string|error {
    string encodedPath = "";
    foreach string segment in re `/`.split(objectPath) {
        string encoded = check url:encode(segment, "UTF-8");
        encoded = re `\+`.replaceAll(encoded, "%20");
        encodedPath += (encodedPath == "" ? "" : "/") + encoded;
    }
    return encodedPath;
}

function generateUploadUrl(string userId, string fileName, string contentType)
        returns UploadUrlResponse|error {
    // Keep paths safe and avoid collisions from simultaneous uploads of the same file.
    string safeName = re `[^A-Za-z0-9._-]`.replaceAll(fileName, "_");
    if safeName == "" || safeName == "." || safeName == ".." {
        return error("A valid file name is required");
    }
    string objectPath = string `uploads/${userId}/${uuid:createType4AsString()}_${safeName}`;
    string encodedPath = check encodeStoragePath(objectPath);
    http:Response resp = check storageClient->post(
        string `/storage/v1/object/upload/sign/${storageBucket}/${encodedPath}`, {}, storageRequestHeaders()
    );
    if resp.statusCode < 200 || resp.statusCode >= 300 {
        return error("Storage service rejected the upload URL request");
    }
    json respJson = check resp.getJsonPayload();
    json|error urlField = respJson.url;
    if urlField !is string {
        return error("Storage service did not return a signed URL");
    }
    return {
        signed_url: string `${supabaseUrl}/storage/v1${urlField}`,
        storage_path: objectPath,
        download_url: string `${supabaseUrl}/storage/v1/object/public/${storageBucket}/${encodedPath}`
    };
}

function deleteFromStorage(string objectPath) returns error? {
    // Supabase removes objects with DELETE /object/{bucket} and a prefixes body.
    http:Response response = check storageClient->delete(
        string `/storage/v1/object/${storageBucket}`, {prefixes: [objectPath]}, headers = storageRequestHeaders()
    );
    if response.statusCode < 200 || response.statusCode >= 300 {
        return error("Failed to delete stored file");
    }
}
