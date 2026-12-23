import {
  Fira_Code as FontMono,
  Gabarito as FontSans,
  Kanit,
} from "next/font/google";

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const fontKanit = Kanit({
  subsets: ["latin"],
  variable: "--font-kanit",
  weight: ["100", "500", "700", "800", "900"],
});
