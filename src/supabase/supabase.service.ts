import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    this.supabase = createClient(
      this.configService.get<string>('SUPABASE_URL'),
      this.configService.get<string>('SUPABASE_ANON_KEY'),
      {
        auth: {
          autoRefreshToken: true,
          persistSession: false,
        },
      },
    );
  }

  // A public getter to access the client instance in other services
  public getClient(): SupabaseClient {
    return this.supabase;
  }

  // Helper method to get the database client
  public get db() {
    return this.supabase;
  }

  // Helper method for storage operations
  public get storage() {
    return this.supabase.storage;
  }

  // Helper method for auth operations
  public get auth() {
    return this.supabase.auth;
  }
}
