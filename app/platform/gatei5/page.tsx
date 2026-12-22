import { permanentRedirect } from "next/navigation";

// Gatei5 was merged into Identi5
export default function Gatei5Page() {
  permanentRedirect("/platform/identi5/");
}
