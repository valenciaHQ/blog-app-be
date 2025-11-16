import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseService } from './supabase.service';

@Global() // Makes the module available everywhere once imported in AppModule
@Module({
  imports: [ConfigModule],
  providers: [SupabaseService],
  exports: [SupabaseService], // Export the service so it can be injected elsewhere
})
export class SupabaseModule {}
