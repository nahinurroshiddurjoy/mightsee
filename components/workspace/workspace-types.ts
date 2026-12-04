import type { ProjectStatus } from "@/db/schema";

export type WorkspaceProject = {
  id: string;
  name: string;
  prompt: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceAsset = {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  url: string | null;
};

export type CanvasScreen = {
  id: string;
  name: string;
  route: string;
  x: number;
  y: number;
  variant: "home" | "explore" | "details" | "profile";
};

export type FileNode = {
  name: string;
  path: string;
  type: "file" | "folder";
  language?: string;
  content?: string;
  children?: FileNode[];
};

export function createInitialScreens(): CanvasScreen[] {
  return [
    {
      id: "screen-home",
      name: "Home",
      route: "/(tabs)/index",
      x: 36,
      y: 120,
      variant: "home",
    },
    {
      id: "screen-explore",
      name: "Explore",
      route: "/(tabs)/explore",
      x: 296,
      y: 120,
      variant: "explore",
    },
    {
      id: "screen-details",
      name: "Details",
      route: "/details/[id]",
      x: 556,
      y: 120,
      variant: "details",
    },
    {
      id: "screen-profile",
      name: "Profile",
      route: "/(tabs)/profile",
      x: 816,
      y: 120,
      variant: "profile",
    },
  ];
}

export function createDummyFileTree(project: WorkspaceProject): FileNode[] {
  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "mightsee-app";

  return [
    {
      name: "app",
      path: "app",
      type: "folder",
      children: [
        {
          name: "_layout.tsx",
          path: "app/_layout.tsx",
          type: "file",
          language: "tsx",
          content: `import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}`,
        },
        {
          name: "(tabs)",
          path: "app/(tabs)",
          type: "folder",
          children: [
            {
              name: "index.tsx",
              path: "app/(tabs)/index.tsx",
              type: "file",
              language: "tsx",
              content: `import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>${project.name}</Text>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Today's Overview</Text>
          <Text style={styles.heroSubtitle}>
            Your generated screens will appear here live.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 26, fontWeight: "800", color: "#111827" },
  heroCard: { padding: 20, borderRadius: 20, backgroundColor: "#7C3AED" },
  heroTitle: { fontSize: 17, fontWeight: "700", color: "#FFFFFF" },
  heroSubtitle: { marginTop: 4, fontSize: 13, color: "rgba(255,255,255,0.85)" },
});`,
            },
            {
              name: "explore.tsx",
              path: "app/(tabs)/explore.tsx",
              type: "file",
              language: "tsx",
              content: `import { SafeAreaView, Text } from "react-native";

export default function ExploreScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF", padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Explore</Text>
    </SafeAreaView>
  );
}`,
            },
            {
              name: "profile.tsx",
              path: "app/(tabs)/profile.tsx",
              type: "file",
              language: "tsx",
              content: `import { SafeAreaView, Text } from "react-native";

export default function ProfileScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF", padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Profile</Text>
    </SafeAreaView>
  );
}`,
            },
          ],
        },
      ],
    },
    {
      name: "components",
      path: "components",
      type: "folder",
      children: [
        {
          name: "PrimaryButton.tsx",
          path: "components/PrimaryButton.tsx",
          type: "file",
          language: "tsx",
          content: `import { Pressable, StyleSheet, Text } from "react-native";

export function PrimaryButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    borderRadius: 14,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
  },
  label: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
});`,
        },
      ],
    },
    {
      name: "app.json",
      path: "app.json",
      type: "file",
      language: "json",
      content: JSON.stringify(
        {
          expo: {
            name: project.name,
            slug,
            version: "1.0.0",
            scheme: slug,
            orientation: "portrait",
            userInterfaceStyle: "light",
          },
        },
        null,
        2
      ),
    },
    {
      name: "package.json",
      path: "package.json",
      type: "file",
      language: "json",
      content: JSON.stringify(
        {
          name: slug,
          version: "1.0.0",
          main: "expo-router/entry",
          dependencies: {
            expo: "~52.0.0",
            "expo-router": "~4.0.0",
            react: "18.3.1",
            "react-native": "0.76.5",
          },
        },
        null,
        2
      ),
    },
  ];
}
