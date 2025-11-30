import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jukqrqoyqlriuwsfizsw.supabase.co"!;
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp1a3FycW95cWxyaXV3c2ZpenN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzOTY5NTMsImV4cCI6MjA3OTk3Mjk1M30.GY2QVPOFUfQQmzYwghwoBt3-hUIRnLvopZ_seyrI9_o"!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
