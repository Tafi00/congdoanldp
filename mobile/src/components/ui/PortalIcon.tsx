import {
  Bell,
  Briefcase,
  Calendar,
  BarChart3,
  CheckCircle2,
  FileText,
  Gift,
  Globe,
  Heart,
  Home,
  Image as ImageIcon,
  Info,
  MapPin,
  MessageSquare,
  Plus,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag as TagIcon,
  Users,
  Wrench,
} from "./icons";
import React from "react";
import type { IconName } from "../../data/constants";

export function PortalIcon({
  name,
  size = 20,
  color = "#1a1c22",
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const props = { size, color, strokeWidth };
  switch (name) {
    case "briefcase":
      return <Briefcase {...props} />;
    case "bell":
      return <Bell {...props} />;
    case "doc":
      return <FileText {...props} />;
    case "cal":
      return <Calendar {...props} />;
    case "gift":
      return <Gift {...props} />;
    case "chat":
      return <MessageSquare {...props} />;
    case "shop":
      return <ShoppingBag {...props} />;
    case "heart":
      return <Heart {...props} />;
    case "share":
      return <Share2 {...props} />;
    case "pin":
      return <MapPin {...props} />;
    case "users":
      return <Users {...props} />;
    case "chart":
      return <BarChart3 {...props} />;
    case "check":
      return <CheckCircle2 {...props} />;
    case "star":
      return <Star {...props} />;
    case "search":
      return <Search {...props} />;
    case "tool":
      return <Wrench {...props} />;
    case "tag":
      return <TagIcon {...props} />;
    case "law":
      return <Scale {...props} />;
    case "home":
      return <Home {...props} />;
    case "plus":
      return <Plus {...props} />;
    case "shield":
      return <ShieldCheck {...props} />;
    case "info":
      return <Info {...props} />;
    case "img":
      return <ImageIcon {...props} />;
    case "fb":
      return <Globe {...props} />;
    default:
      return <ShieldCheck {...props} />;
  }
}
