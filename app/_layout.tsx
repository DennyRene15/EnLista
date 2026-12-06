import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { ActivityIndicator, Button, Text, View } from 'react-native';
import { iniciarBase } from '../src/database';

export function ErrorBoundary({ retry }: { retry: () => Promise<void> }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Text>No se pudo iniciar En Lista.</Text>
      <Button title="Reintentar" onPress={() => { void retry(); }} />
    </View>
  );
}

export default function Layout() {
  return (
    <Suspense fallback={<ActivityIndicator style={{ flex: 1 }} />}>
      <SQLiteProvider databaseName="mis-tareas.db" onInit={iniciarBase} useSuspense>
    <StatusBar style="dark" />
    <Stack screenOptions={{
      headerStyle: { backgroundColor: '#F5F8FF' },
      headerTintColor: '#172747', headerShadowVisible: false,
    }}>
      <Stack.Screen name="index" options={{ title: 'En Lista' }} />
      <Stack.Screen name="tarea" options={{ title: 'Tarea' }} />
    </Stack>
      </SQLiteProvider>
    </Suspense>
  );
}
