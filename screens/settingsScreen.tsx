import React from "react";
import { SafeAreaView, View, Text, StyleSheet } from "react-native";

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>⚙ Settings</Text>
      </View>
      <View style={styles.body}>
        <Text>Simple settings placeholder — nothing complicated.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "700" },
  body: { padding: 16 },
});
