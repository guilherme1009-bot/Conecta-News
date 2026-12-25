import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id") ?? "";

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(id)) {
      return new Response("Link inválido.", {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Busca o destino somente de campanhas atualmente publicáveis.
    const nowIso = new Date().toISOString();
    const { data: campaign } = await supabase
      .from("ads_campaigns")
      .select("destination_url, campaign_status, starts_at, ends_at")
      .eq("id", id)
      .maybeSingle();

    if (
      !campaign ||
      campaign.campaign_status !== "active" ||
      campaign.starts_at > nowIso ||
      campaign.ends_at <= nowIso
    ) {
      return new Response("Esta campanha não está mais ativa.", {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    let destination: URL;
    try {
      destination = new URL(campaign.destination_url);
      if (destination.protocol !== "http:" && destination.protocol !== "https:") {
        throw new Error("bad protocol");
      }
    } catch {
      return new Response("Destino inválido.", {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    // Clique registrado no SERVIDOR antes do redirecionamento.
    const insert = supabase.from("ads_clicks").insert({ campaign_id: id });
    if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
      EdgeRuntime.waitUntil(insert);
    } else {
      await insert;
    }

    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        Location: destination.toString(),
        "Cache-Control": "no-store",
      },
    });
  } catch (_err) {
    return new Response("Erro interno.", {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" },
    });
  }
});
