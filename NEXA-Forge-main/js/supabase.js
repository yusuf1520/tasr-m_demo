/* NEXA Forge — Supabase Client */
const { createClient } = supabase;
window.sb = createClient(
  'https://scznnlhlmmqcpiceheob.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjem5ubGhsbW1xY3BpY2VoZW9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3OTAwNzUsImV4cCI6MjA5NDM2NjA3NX0.MZqnyJg92r_5njjknOFI8m39KlLMDdIIdrB8o2Cq1bg'
);