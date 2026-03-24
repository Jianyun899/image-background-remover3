export interface Env {
  REMOVE_BG_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    try {
      const formData = await request.formData();
      const imageFile = formData.get("image_file");

      if (!imageFile || !(imageFile instanceof File)) {
        return new Response(JSON.stringify({ error: "No image file provided" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Check file size (max 10MB)
      if (imageFile.size > 10 * 1024 * 1024) {
        return new Response(JSON.stringify({ error: "File size exceeds 10MB limit" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Forward to Remove.bg API
      const removeBgForm = new FormData();
      removeBgForm.append("image_file", imageFile);
      removeBgForm.append("size", "auto");

      const response = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: {
          "X-Api-Key": env.REMOVE_BG_API_KEY,
        },
        body: removeBgForm,
      });

      if (!response.ok) {
        const errorData = await response.json() as { errors?: Array<{ title: string }> };
        const errorMsg = errorData.errors?.[0]?.title || "Remove.bg API error";
        return new Response(JSON.stringify({ error: errorMsg }), {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const imageBuffer = await response.arrayBuffer();
      return new Response(imageBuffer, {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "image/png",
          "Content-Disposition": "attachment",
        },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
