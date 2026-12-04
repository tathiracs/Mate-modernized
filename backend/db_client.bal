function truncateStr(string s, int maxLen) returns string {
    if s.length() <= maxLen {
        return s;
    }
    return s.substring(0, maxLen) + "...";
}

function logActivity(string userId, string activityType, string title,
        string details, string relatedId) returns error? {
    _ = check dbClient->execute(
        `INSERT INTO activity_logs (user_id, type, title, details, related_id)
         VALUES (${userId}, ${activityType}, ${title}, ${details}, ${relatedId})`
    );
}

function getUserActivityList(string userId, int limitCount) returns json|error {
    ActivityLog[] logs = check from var row in dbClient->query(
        `SELECT id::text, user_id, type, title, details, related_id, created_at::text
         FROM activity_logs
         WHERE user_id = ${userId}
         ORDER BY created_at DESC
         LIMIT ${limitCount}`,
        ActivityLog
        )
        select row;

    return logs.toJson();
}

function getUserStats(string userId) returns json|error {
    record {|int count;|}|error uploadsR = dbClient->queryRow(
        `SELECT COUNT(*)::int AS count FROM materials WHERE author_id = ${userId}`
    );
    record {|int count;|}|error questionsR = dbClient->queryRow(
        `SELECT COUNT(*)::int AS count FROM questions WHERE author_id = ${userId}`
    );

    int uploads = uploadsR is record {|int count;|} ? uploadsR.count : 0;
    int requestsPosted = questionsR is record {|int count;|} ? questionsR.count : 0;

    return {
        uploads,
        requestsPosted,
        studyStreak: 0,
        totalViews: 0,
        followers: 0,
        following: 0
    };
}

function getUserAchievements(int karma) returns json {
    return [
        {
            id: 1,
            name: "First Upload",
            description: "Uploaded your first material",
            icon: "🎯",
            unlocked: true
        },
        {
            id: 2,
            name: "Helper",
            description: "Answered 10 questions",
            icon: "🤝",
            unlocked: karma > 500
        },
        {
            id: 3,
            name: "Popular",
            description: "Got 100 upvotes",
            icon: "⭐",
            unlocked: karma > 1000
        },
        {
            id: 4,
            name: "Streak Master",
            description: "7 day study streak",
            icon: "🔥",
            unlocked: false
        },
        {
            id: 5,
            name: "Top Contributor",
            description: "Be in top 10 leaderboard",
            icon: "👑",
            unlocked: karma > 5000
        },
        {
            id: 6,
            name: "Mentor",
            description: "Help 100 students",
            icon: "🎓",
            unlocked: karma > 10000
        }
    ];
}

function getYearReviewStats(string userId) returns json|error {
    record {|int karma;|}|error userR = dbClient->queryRow(
        `SELECT karma FROM users WHERE id = ${userId}`
    );
    int currentKarma = userR is record {|int karma;|} ? userR.karma : 0;

    record {|int count; int total_downloads; int total_upvotes;|}|error matStats = dbClient->queryRow(
        `SELECT COUNT(*)::int AS count,
                COALESCE(SUM(downloads), 0)::int AS total_downloads,
                COALESCE(SUM(upvotes), 0)::int AS total_upvotes
         FROM materials WHERE author_id = ${userId}`
    );

    record {|int count;|}|error qStats = dbClient->queryRow(
        `SELECT COUNT(*)::int AS count FROM questions WHERE author_id = ${userId}`
    );

    record {|int count; int accepted;|}|error aStats = dbClient->queryRow(
        `SELECT COUNT(*)::int AS count,
                COALESCE(SUM(CASE WHEN is_accepted THEN 1 ELSE 0 END), 0)::int AS accepted
         FROM answers WHERE author_id = ${userId}`
    );

    int uploadCount = matStats is record {|int count; int total_downloads; int total_upvotes;|}
        ? matStats.count : 0;
    int totalDownloads = matStats is record {|int count; int total_downloads; int total_upvotes;|}
        ? matStats.total_downloads : 0;
    int totalMaterialUpvotes = matStats is record {|int count; int total_downloads; int total_upvotes;|}
        ? matStats.total_upvotes : 0;
    int questionCount = qStats is record {|int count;|} ? qStats.count : 0;
    int answerCount = aStats is record {|int count; int accepted;|} ? aStats.count : 0;
    int acceptedAnswers = aStats is record {|int count; int accepted;|} ? aStats.accepted : 0;

    int studentsHelped = totalDownloads + acceptedAnswers + totalMaterialUpvotes;
    int contributions = uploadCount + questionCount + answerCount;

    string superpower = "The Scholar";
    string superpowerDescription = "Your dedication to learning is inspiring.";

    if uploadCount > 5 && uploadCount > answerCount {
        superpower = "The Note Ninja";
        superpowerDescription = "Your uploads are saving grades left and right.";
    } else if answerCount > 5 && answerCount > uploadCount {
        superpower = "The Problem Solver";
        superpowerDescription = "No question is too tough for you to crack.";
    } else if currentKarma > 1000 {
        superpower = "Community Legend";
        superpowerDescription = "You're a pillar of the Mate community.";
    } else if contributions > 20 {
        superpower = "The Consistent";
        superpowerDescription = "Show up, do the work. That's your motto.";
    }

    return {
        totalKarma: currentKarma,
        studentsHelped,
        contributions,
        superpower,
        superpowerDescription
    };
}

// Normalize empty SQL arrays before sending the profile to the frontend.
function userProfileJson(User user) returns json {
    User profile = user.clone();
    profile.badges = profile.badges ?: [];
    profile.interests = profile.interests ?: [];
    profile.saved_material_ids = profile.saved_material_ids ?: [];
    return profile.toJson();
}
