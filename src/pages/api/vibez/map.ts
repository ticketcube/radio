import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@/integrations/supabase/client";
import 
...
   console.error("[vibez/map] unexpected error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}