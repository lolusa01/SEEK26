import React from "react";
import { View, Text, Pressable, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ProfileDrawerSimpleProps {
  visible: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
}

export default function ProfileDrawerSimple({
  visible,
  onClose,
  userName,
  userEmail,
}: ProfileDrawerSimpleProps) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* Full screen container */}
      <View style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.7)" }}>
        {/* Close area */}
        <Pressable 
          onPress={onClose} 
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          {/* Drawer content - stop propagation */}
          <Pressable 
            onPress={(e) => e.stopPropagation()}
            style={{
              width: "80%",
              backgroundColor: "#1a1a1a",
              borderRadius: 20,
              padding: 24,
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: "#2a2a2a",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <Ionicons name="person" size={40} color="#D1FF43" />
              </View>
              <Text style={{ color: "#ffffff", fontSize: 24, fontWeight: "bold", marginBottom: 4 }}>
                {userName || "Friend"}
              </Text>
              <Text style={{ color: "#9ca3af", fontSize: 16 }}>{userEmail}</Text>
            </View>

            <Text style={{ color: "#D1FF43", fontSize: 18, fontWeight: "bold", textAlign: "center", marginBottom: 8 }}>
              🎉 DRAWER IS WORKING! 🎉
            </Text>
            
            <Text style={{ color: "#ffffff", fontSize: 14, textAlign: "center", marginBottom: 20 }}>
              This is a simplified test drawer. If you can see this, the state and rendering are working correctly!
            </Text>

            <Pressable
              onPress={onClose}
              style={{
                backgroundColor: "#D1FF43",
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#000000", fontSize: 16, fontWeight: "bold" }}>
                Close Drawer
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </View>
    </Modal>
  );
}
