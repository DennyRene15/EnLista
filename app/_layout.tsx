import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { iniciarBase } from '../src/database';

export default function Layout() {
  return (
    <SQLiteProvider databaseName="mis-tareas.db" onInit={iniciarBase}>
      <Stack screenOptions={{ headerTransparent: false, headerStyle: { backgroundColor: '#F5F8FF' }, headerTintColor: '#172747', headerShadowVisible: false }}>
        <Stack.Screen name="index" options={{ title: 'En Lista' }} />
        <Stack.Screen name="tarea" options={{ title: 'Tarea' }} />
      </Stack>
    </SQLiteProvider>
  );
}
