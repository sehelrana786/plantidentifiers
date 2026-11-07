import { useNavigate } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { buildScanContext, type ScanResult } from "@/lib/scan-schema";

export function ConsultBotanist({ result, scannedAt }: { result: ScanResult; scannedAt?: string | undefined }) {
  const navigate = useNavigate();
  const consult = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) { toast.error("Please sign in to consult the botanist."); return; }
    try {
      const consultation = crypto.randomUUID();
      sessionStorage.setItem(`botanist:${data.session.user.id}:${consultation}`, JSON.stringify(buildScanContext(result, scannedAt)));
      await navigate({ to: "/chat", search: { consultation } });
    } catch {
      toast.error("Could not open the consultation. Please allow browser storage and try again.");
    }
  };
  return <Button onClick={consult}><MessageCircle /> Consult Botanist</Button>;
}