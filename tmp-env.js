for (const [key, value] of Object.entries(process.env)) {
  if (key.includes("SUPABASE") || key.includes("DB") || key.includes("POSTGRES") || key.includes("PASS")) {
    console.log(`${key}=${value}`);
  }
}
