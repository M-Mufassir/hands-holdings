"use client";

import React from "react";
import {
  Activity,
  BatteryCharging,
  Box,
  Building2,
  Cable,
  Car,
  CircuitBoard,
  Clock,
  Cog,
  Cpu,
  Disc,
  Fan,
  Flame,
  Gauge,
  HelpCircle,
  Laptop,
  Layers,
  Lightbulb,
  Monitor,
  Package,
  Plug,
  Radar,
  Shield,
  Sliders,
  Snowflake,
  Sparkles,
  Sun,
  ToggleRight,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";

export interface CategoryIconOption {
  key: string;
  label: string;
  component: React.ComponentType<{ className?: string }>;
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { key: "cpu", label: "Electronics / CPU", component: Cpu },
  { key: "circuit-board", label: "PCB / Arduino", component: CircuitBoard },
  { key: "lightbulb", label: "Lighting / Bulb", component: Lightbulb },
  { key: "zap", label: "Electrical / Power", component: Zap },
  { key: "wind", label: "Air Conditioner", component: Wind },
  { key: "snowflake", label: "Cooling / BTU", component: Snowflake },
  { key: "laptop", label: "Laptops & Tech", component: Laptop },
  { key: "car", label: "Vehicle Parts", component: Car },
  { key: "building", label: "Elevator & Lift", component: Building2 },
  { key: "fan", label: "Fan & Exhaust", component: Fan },
  { key: "wrench", label: "Tools & Brackets", component: Wrench },
  { key: "cable", label: "Cables & Hoses", component: Cable },
  { key: "plug", label: "Power Cord", component: Plug },
  { key: "monitor", label: "Displays / LCD", component: Monitor },
  { key: "radar", label: "Sensors & IoT", component: Radar },
  { key: "cog", label: "Motors & Gears", component: Cog },
  { key: "toggle-right", label: "Switches / Relay", component: ToggleRight },
  { key: "gauge", label: "Meters / Condenser", component: Gauge },
  { key: "activity", label: "Volt / Signal", component: Activity },
  { key: "battery-charging", label: "Capacitor / Power", component: BatteryCharging },
  { key: "clock", label: "Timers", component: Clock },
  { key: "disc", label: "Washing Machine", component: Disc },
  { key: "flame", label: "Rice Cooker / Heat", component: Flame },
  { key: "sliders", label: "Blender / Control", component: Sliders },
  { key: "sun", label: "Tube / Solar Light", component: Sun },
  { key: "sparkles", label: "Chandelier / Decor", component: Sparkles },
  { key: "shield", label: "Breakers / Lock", component: Shield },
  { key: "layers", label: "Conduit Pipes", component: Layers },
  { key: "box", label: "Casing / Enclosure", component: Box },
  { key: "package", label: "Spare Parts / Jars", component: Package },
  { key: "help-circle", label: "On Request Parts", component: HelpCircle },
];

const ICON_MAP = new Map(CATEGORY_ICON_OPTIONS.map((i) => [i.key, i.component]));

export function CategoryIcon({
  iconKey,
  className = "h-4 w-4",
}: {
  iconKey?: string | null;
  className?: string;
}) {
  const IconComponent = (iconKey && ICON_MAP.get(iconKey)) || Cpu;
  return <IconComponent className={className} />;
}
