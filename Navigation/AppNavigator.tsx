import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import InicioAppScreen from "../Screens/InicioAppScreen";

const Tab = createBottomTabNavigator();

// 🔥 Separamos lógica para usar safe area correctamente
function Tabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        // 🎨 Colores
        tabBarActiveTintColor: "#38bdf8",
        tabBarInactiveTintColor: "#e2e8f0",

        // 🎯 Tab flotante + separación real del sistema
        tabBarStyle: {
          position: "absolute",
          bottom: insets.bottom + 10, // 🔥 solución REAL
          left: 15,
          right: 15,
          backgroundColor: "#0f172a",
          borderRadius: 20,
          height: 75,
          borderTopWidth: 0,
          elevation: 12,
          paddingBottom: 10,
          paddingTop: 8,
        },

        // 🧠 Texto visible y bien alineado
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginBottom: 6,
        },

        tabBarItemStyle: {
          paddingVertical: 5,
        },

        tabBarIconStyle: {
          marginBottom: 2,
        },
      }}
    >
      {/* 🏠 INICIO */}
      <Tab.Screen
        name="Inicio"
        component={InicioAppScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" size={size + 2} color={color} />
          ),
        }}
      />

     
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tabs />
        <StatusBar style="light" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}