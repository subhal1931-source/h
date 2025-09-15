import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };
    
    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string, displayName: string, avatar: string) => {
    try {
      // Try to sign in first
      const signInResult = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      let { data, error } = signInResult;

      // If sign in fails, try to sign up
      if (error && (error.message.includes('Invalid login credentials') || error.message.includes('Email not confirmed'))) {
        const signUpResult = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              avatar_url: avatar,
            }
          }
        });
        data = signUpResult.data;
        error = signUpResult.error;
        
        // Wait for signup to complete
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else if (!error && data.user) {
        // Update profile if sign in was successful
        await supabase.auth.updateUser({
          data: {
            display_name: displayName,
            avatar_url: avatar,
          }
        });
      }
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error signing in:', error);
      return { data: null, error };
    }
  };

  const signInAnonymously = async (displayName: string, avatar: string) => {
    try {
      // Generate a unique email for anonymous users
      const anonymousEmail = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 15)}@anonchat.com`;
      const anonymousPassword = `temp_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
      
      const { data, error } = await supabase.auth.signUp({
        email: anonymousEmail,
        password: anonymousPassword,
        options: {
          data: {
            display_name: displayName,
            avatar_url: avatar,
          }
        }
      });
      
      if (error) throw error;
      
      // Wait a moment for the session to be established
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { data, error: null };
    } catch (error) {
      console.error('Error signing in:', error);
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const updateProfile = async (updates: { display_name?: string; avatar_url?: string }) => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: updates
      });
      if (error) throw error;
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  return {
    user,
    loading,
    signInWithEmail,
    signInAnonymously,
    signOut,
    updateProfile,
  };
};