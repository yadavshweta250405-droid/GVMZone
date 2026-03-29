import { supabase as defaultSupabase } from "@/lib/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

export interface ForumPost {
    id: string;
    title: string;
    content: string;
    category: string;
    author_id: string;
    likes: number;
    created_at: number;
    author?: { name: string; avatar?: string };
    replies_count?: number;
}

export interface ForumReply {
    id: string;
    post_id: string;
    content: string;
    author_id: string;
    created_at: number;
    author?: { name: string; avatar?: string };
}

export async function getPosts(client: SupabaseClient = defaultSupabase): Promise<ForumPost[]> {
    // Use a join to get author names if possible, else fetch separately
    const { data, error } = await client
        .from("forum_posts")
        .select(`
      *,
      users(name),
      forum_replies(count)
    `)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data.map((d: any) => ({
        ...d,
        author: { name: d.users?.name || "Anonymous", avatar: d.users?.name?.charAt(0) || "U" },
        replies_count: d.forum_replies ? d.forum_replies[0].count : 0
    }));
}

export async function createPost(title: string, content: string, category: string, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    const { data, error } = await client.from("forum_posts").insert([
        { title, content, category, author_id: userData.user.id }
    ]).select().single();

    if (error) throw error;
    return data;
}

export async function getReplies(postId: string, client: SupabaseClient = defaultSupabase): Promise<ForumReply[]> {
    const { data, error } = await client
        .from("forum_replies")
        .select(`
      *,
      users(name)
    `)
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

    if (error) throw error;
    return data.map((d: any) => ({
        ...d,
        author: { name: d.users?.name || "Anonymous", avatar: d.users?.name?.charAt(0) || "U" }
    }));
}

export async function addReply(postId: string, content: string, client: SupabaseClient = defaultSupabase) {
    const { data: userData } = await client.auth.getUser();
    if (!userData?.user) throw new Error("Not logged in");

    const { data, error } = await client.from("forum_replies").insert([
        { post_id: postId, content, author_id: userData.user.id }
    ]).select().single();

    if (error) throw error;
    return data;
}

export async function likePost(postId: string, client: SupabaseClient = defaultSupabase) {
    // Simple increment via RPC or fetch/update
    // For simplicity here, fetch existing and add 1
    const { data: post } = await client.from("forum_posts").select("likes").eq("id", postId).single();
    if (!post) throw new Error("Post not found");

    const { data, error } = await client
        .from("forum_posts")
        .update({ likes: post.likes + 1 })
        .eq("id", postId)
        .select()
        .single();

    if (error) throw error;
    return data;
}
