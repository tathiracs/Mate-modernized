
export const useShare = () => {
    const handleShare = async (title: string, text: string, url: string = window.location.href) => {
        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch (error) {
                // User cancelled or error
                console.log('Error sharing:', error);
            }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                // Fallback UI - using window.alert for simplicity as no toast context is evident in snippet
                // In a real app, use a toast
                alert('Link copied to clipboard!');
            } catch (err) {
                console.error('Failed to copy locally', err);
            }
        }
    };

    return { handleShare };
};
