import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Message } from '../types';
import { useChatStore } from '../stores/chatStore';
import { useUser } from '../stores/authStore';

export function useMessages(receiverId: string, propertyId?: string) {
  const user = useUser();
  const { addMessage, setMessages } = useChatStore();
  const threadKey = user ? `${user.id}_${receiverId}` : '';

  const query = useQuery({
    queryKey: ['messages', user?.id, receiverId],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),` +
          `and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`
        )
        .order('created_at', { ascending: true });
      if (error) throw error;
      setMessages(threadKey, data ?? []);
      return data as Message[];
    },
    enabled: !!user && !!receiverId,
  });

  // Realtime subscription
  useEffect(() => {
    if (!user || !receiverId) return;
    const channel = supabase
      .channel(`messages:${threadKey}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        (payload) => {
          addMessage(threadKey, payload.new as Message);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, receiverId]);

  return query;
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const user = useUser();

  return useMutation({
    mutationFn: async ({
      receiverId,
      content,
      propertyId,
    }: {
      receiverId: string;
      content: string;
      propertyId?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          content,
          property_id: propertyId,
          read: false,
        })
        .select()
        .single();
      if (error) throw error;
      return data as Message;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ['messages', user?.id, vars.receiverId],
      });
    },
  });
}

export function useChatThreads() {
  const user = useUser();

  return useQuery({
    queryKey: ['chat_threads', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users!sender_id(id, name, profile_photo, role),
          receiver:users!receiver_id(id, name, profile_photo, role)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
    staleTime: 30 * 1000,
  });
}
