import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";

export const useRecommendedProducts = (selectedProblem, selectedRoutine) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["recommended-products", selectedProblem, selectedRoutine],
    queryFn: async () => {
      if (!selectedProblem || !selectedRoutine || !supabase) {
        return [];
      }

      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, price, discounted_price, is_discounted, main_image_url, category, subcategory_id, slug, published, short_description, short_description_en, routine_type, stock")
        .contains("skin_problems", [selectedProblem])
        .eq("routine_type", selectedRoutine)
        .eq("published", true)
        .limit(12);

      if (error) {
        console.error('Error fetching recommended products:', error);
        throw error;
      }

      // Shuffle products for variety
      const shuffled = (data || [])
        .sort(() => Math.random() - 0.5)
        .slice(0, 12);

      return shuffled;
    },
    enabled: !!selectedProblem && !!selectedRoutine && !!supabase,
  });
};
