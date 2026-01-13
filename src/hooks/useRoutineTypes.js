import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";

export const useRoutineTypes = (selectedProblem) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["routine-types", selectedProblem],
    queryFn: async () => {
      if (!selectedProblem || !supabase) {
        return [];
      }

      const { data, error } = await supabase
        .from("products")
        .select("routine_type")
        .contains("skin_problems", [selectedProblem])
        .not("routine_type", "is", null)
        .eq("published", true);

      if (error) {
        console.error('Error fetching routine types:', error);
        throw error;
      }

      // Get unique routine types
      const uniqueRoutines = [...new Set((data || []).map(item => item.routine_type).filter(Boolean))];
      return uniqueRoutines;
    },
    enabled: !!selectedProblem && !!supabase,
  });
};
