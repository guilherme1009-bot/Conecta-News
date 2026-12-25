import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const VALID_SLOTS = ["home_top", "sidebar", "in_feed", "article"];

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const slot = url.searchParams.get("slot") ?? "";
    if (!VALID_SLOTS.includes(slot)) {
      return json({ error: "Slot inválido." }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const nowIso = new Date().toISOString();

    // Campanhas publicáveis: ativas, dentro do período contratado e vinculadas
    // à posição solicitada (uma campanha pode pertencer a várias posições).
    // Pausada/cancelada/rascunho/agendada/encerrada nunca aparecem.
    const { data: campaigns, error } = await supabase
      .from("ads_campaigns")
      .select(
        "id, name, description, destination_url, banner_desktop_path, banner_mobile_path, starts_at, ends_at, ads_campaign_slots!inner(slot_slug)",
      )
      .eq("campaign_status", "active")
      .eq("ads_campaign_slots.slot_slug", slot)
      .lte("starts_at", nowIso)
      .gt("ends_at", nowIso)
      .order("starts_at", { ascending: false });

    if (error) return json({ error: "Falha ao buscar campanhas." }, 500);
    if (!campaigns || campaigns.length === 0) {
      return json({ ad: null });
    }

    // Rotação: escolha ponderada aleatória entre campanhas elegíveis.
    const pick = campaigns[Math.floor(Math.random() * campaigns.length)];

    // URLs assinadas de curta duração para os criativos no bucket privado.
    const signUrl = async (path: string | null) => {
      if (!path) return null;
      const { data } = await supabase.storage
        .from("ads-creatives")
        .createSignedUrl(path, 60 * 60);
      return data?.signedUrl ?? null;
    };

    const [imageUrl, mobileUrl] = await Promise.all([
      signUrl(pick.banner_desktop_path),
      signUrl(pick.banner_mobile_path),
    ]);

    if (!imageUrl && !mobileUrl) {
      return json({ ad: null });
    }

    // Impressão registrada no SERVIDOR — o navegador não grava métricas.
    const insert = supabase.from("ads_impressions").insert({
      campaign_id: pick.id,
      slot_slug: slot,
    });
    // Registro em segundo plano; a resposta não depende dele.
    if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
      EdgeRuntime.waitUntil(insert);
    } else {
      await insert;
    }

    return json({
      ad: {
        id: pick.id,
        name: pick.name,
        description: pick.description,
        clickUrl: `${url.origin}/functions/v1/ads-click?id=${pick.id}`,
        imageUrl,
        mobileUrl,
        endsAt: pick.ends_at,
      },
    });
  } catch (_err) {
    return json({ error: "Erro interno." }, 500);
  }
});
