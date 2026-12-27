import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Review {
  id: string;
  name: string;
  role: string;
  location: string;
  review: string;
  rating: number;
  verified: boolean;
  status: string;
  created_at: string;
}

export interface NewReview {
  name: string;
  role: string;
  location: string;
  review: string;
  rating: number;
}

// Fetch all approved reviews from the database
export const useReviews = () => {
  return useQuery({
    queryKey: ["reviews"],
    queryFn: async (): Promise<Review[]> => {
      // Use the reviews_public view to avoid exposing user_id
      const { data, error } = await supabase
        .from("reviews_public" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching reviews:", error);
        throw error;
      }

      return (data as unknown as Review[]) || [];
    },
  });
};

// Get just the review count (for badges, etc.)
export const useReviewCount = () => {
  return useQuery({
    queryKey: ["reviews", "count"],
    queryFn: async (): Promise<number> => {
      const { count, error } = await supabase
        .from("reviews_public" as any)
        .select("*", { count: "exact", head: true });

      if (error) {
        console.error("Error fetching review count:", error);
        throw error;
      }

      return count || 0;
    },
  });
};

// Submit a new review (requires authentication)
export const useSubmitReview = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (newReview: NewReview): Promise<Review> => {
      // Get the current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        throw new Error("You must be logged in to submit a review");
      }

      const { data, error } = await supabase
        .from("reviews")
        .insert({
          name: newReview.name,
          role: newReview.role,
          location: newReview.location,
          review: newReview.review,
          rating: newReview.rating,
          // Reviews wait for admin approval (Admin > Content > Reviews). The "verified" mark is set by the
          // moderator when approving; the public page only shows approved reviews.
          verified: false,
          status: "pending",
          user_id: user.id,
        } as any)
        .select()
        .single();

      if (error) {
        console.error("Error submitting review:", error);
        throw error;
      }

      return data as Review;
    },
    onSuccess: () => {
      // Invalidate queries to refetch reviews
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast({
        title: "Review submitted!",
        description: "Thank you! It will appear on the site once our team has approved it.",
      });
    },
    onError: (error: Error) => {
      console.error("Failed to submit review:", error);
      toast({
        title: "Submission Failed",
        description: error.message || "There was an error submitting your review. Please try again.",
        variant: "destructive",
      });
    },
  });
};
