import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export function useTasks() {
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const {data,error}=await supabase.from('tasks').select('*').order('created_at',{ascending:false});
      if(error)throw error;
      return data||[];
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const channel = supabase
      .channel('tasks-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => {
          queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-tasks"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const createTask = useMutation({
    mutationFn: async (input: string | { title: string; assigned_to?: string | null; priority?: string }) => {
      const taskData = typeof input === 'string'
        ? { title: input, is_done: false }
        : { title: input.title, is_done: false, assigned_to: input.assigned_to || null, priority: input.priority || 'normal' };

      const { error } = await supabase
        .from('tasks')
        .insert([taskData]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-tasks"] });
    }
  });

  const toggleTask = useMutation({
    mutationFn: async ({ id, is_done }: { id: number; is_done: boolean }) => {
      const { error } = await supabase
        .from('tasks')
        .update({ is_done })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-tasks"] });
    }
  });

  const deleteTask = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-tasks"] });
    }
  });

  const resetDailyRoutine = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('tasks')
        .update({ is_done: false })
        .eq('is_done', true);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-tasks"] });
    }
  });

  return {
    tasks,
    isLoading,
    isError,
    refetch,
    createTask,
    toggleTask,
    deleteTask,
    resetDailyRoutine
  };
}
