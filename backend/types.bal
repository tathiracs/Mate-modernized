// ==========================================
// DATABASE RECORD TYPES
// ==========================================

public type User record {|
    string id;
    string name;
    string? email;
    int karma;
    // The PostgreSQL connector maps empty arrays to nil when reading rows.
    string[]? badges;
    string role;
    string? university;
    string? school;
    string? major;
    string? year;
    string? grade;
    string[]? interests;
    string[]? saved_material_ids;
    string? joined_at;
|};

public type Material record {|
    string? id;
    string title;
    string subject;
    string? description;
    string[] tags;
    string author_id;
    string author_name;
    string? author_university;
    string author_role;
    string file_type;
    string download_url;
    string storage_path;
    int upvotes;
    int views;
    int downloads;
    float? rating;
    int rating_count;
    string? extracted_content;
    string? content;
    string[]? upvoted_by;
    string? upload_date;
    string? created_at;
|};

public type Question record {|
    string? id;
    string title;
    string subject;
    string? description;
    int bounty;
    string 'type;
    string author_id;
    string author_name;
    string? author_university;
    string author_role;
    string status;
    int answer_count;
    int views;
    string? created_at;
    string? updated_at;
|};

public type Answer record {|
    string? id;
    string question_id;
    string content;
    string 'type;
    string? file_url;
    string author_id;
    string author_name;
    string author_role;
    int upvotes;
    boolean is_accepted;
    string? created_at;
|};

public type Report record {|
    string? id;
    string target_id;
    string target_type;
    string? target_content;
    string reported_author_id;
    string reported_author_name;
    string reporter_id;
    string reporter_name;
    string reason;
    string? description;
    string status;
    string? created_at;
|};

public type ActivityLog record {|
    string? id;
    string user_id;
    string 'type;
    string title;
    string? details;
    string related_id;
    string? created_at;
|};

// ==========================================
// API REQUEST / RESPONSE TYPES
// ==========================================

public type CreateUserRequest record {|
    string name;
    string? university = ();
    string? school = ();
    string? major = ();
    string? year = ();
    string? grade = ();
    string[]? interests = ();
|};

public type UpdateUserRequest record {|
    string? name = ();
    string? university = ();
    string? school = ();
    string? major = ();
    string? year = ();
    string? grade = ();
    string[]? interests = ();
|};

public type CreateMaterialRequest record {|
    string title;
    string subject;
    string? description = ();
    string[] tags = [];
    string storage_path;
    string download_url;
    string file_type;
    string? extracted_text = ();
|};

public type SaveContentRequest record {|
    string content;
|};

public type CreateQuestionRequest record {|
    string title;
    string subject;
    string? description = ();
    int bounty = 0;
    string 'type = "question";
|};

public type CreateAnswerRequest record {|
    string content;
|};

public type RateMaterialRequest record {|
    int rating;
|};

public type SubmitReportRequest record {|
    string target_id;
    string target_type;
    string? target_content = ();
    string reported_author_id;
    string reported_author_name;
    string reason;
    string? description = ();
|};

public type UpdateReportStatusRequest record {|
    string status;
|};

public type UploadUrlRequest record {|
    string file_name;
    string content_type;
|};

public type UploadUrlResponse record {|
    string signed_url;
    string storage_path;
    string download_url;
|};

public type UniversityRanking record {|
    string name;
    int score;
    int students;
|};

public type AIChatRequest record {|
    string message;
    string? context = ();
    json[]? history = ();
|};

public type AISearchRequest record {|
    string query;
|};

public type FlashcardRequest record {|
    string content;
|};

public type ConceptMapRequest record {|
    string content;
    string title;
|};

public type FileMetadataRequest record {|
    string filename;
|};

public type AuthenticatedUser record {|
    string sub;
    string? email;
    string? name;
    string role;
|};
