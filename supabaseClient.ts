import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://muvzishmpjkjgkecuvop.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11dnppc2htcGpramdrZWN1dm9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0ODI0MTAsImV4cCI6MjA4NTA1ODQxMH0.IYS4lKMtYr95VWcTAR5plQRYjiENivv7WuYB7PZw8zw';

export const supabase = createClient(supabaseUrl, supabaseKey);