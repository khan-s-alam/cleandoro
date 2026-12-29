import {
  BadgeCheck, BadgeIndianRupee, Bath, Building2, CalendarCheck, CalendarClock, ClipboardCheck,
  CookingPot, Droplets, Eye, HeartHandshake, House, HousePlus, Leaf, MessageCircle,
  MessageCircleHeart, ShieldCheck, Sofa, Sparkles, SprayCan, Wrench,
} from 'lucide-react';

/**
 * Maps icon names used in JSON files to Lucide components.
 * To use a new icon in JSON, import it from lucide-react and add it here.
 */
const ICONS = {
  BadgeCheck, BadgeIndianRupee, Bath, Building2, CalendarCheck, CalendarClock, ClipboardCheck,
  CookingPot, Droplets, Eye, HeartHandshake, House, Home: House, HousePlus, Leaf, MessageCircle,
  MessageCircleHeart, ShieldCheck, Sofa, Sparkles, SprayCan, Wrench,
};

export default function Icon({ name, ...props }) {
  const Component = ICONS[name] || Sparkles;
  return <Component aria-hidden="true" {...props} />;
}
