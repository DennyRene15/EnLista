import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { eliminarTarea, listarTareas, type Tarea } from '../src/database';
import { ui } from '../src/ui';

export default function Lista() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [tareas, setTareas] = useState<Tarea[]>([]);

  const cargar = useCallback(async () => {
    try { setTareas(await listarTareas(db)); }
    catch { Alert.alert('No se pudieron leer las tareas'); }
  }, [db]);

  useFocusEffect(useCallback(() => { void cargar(); }, [cargar]));

  function confirmarBorrado(tarea: Tarea) {
    Alert.alert('Eliminar tarea', tarea.titulo, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        try { await eliminarTarea(db, tarea.id); await cargar(); }
        catch { Alert.alert('No se pudo eliminar la tarea'); }
      }},
    ]);
  }

  return (
    <View style={ui.screen}>
      <Text style={ui.title}>Lista de tareas</Text>
      <Pressable accessibilityRole="button" style={ui.button} onPress={() => router.push('/tarea')}>
        <Text style={ui.buttonText}>+ Nueva tarea</Text>
      </Pressable>
      <FlatList
        data={tareas} keyExtractor={tarea => String(tarea.id)}
        ListEmptyComponent={<Text>Todavía no tienes tareas.</Text>}
        renderItem={({ item }) => (
          <View style={ui.card}>
            <Text style={ui.task}>{item.titulo}</Text>
            <View style={ui.actions}>
              <Pressable accessibilityRole="button" style={ui.link}
                onPress={() => router.push({ pathname: '/tarea', params: { id: String(item.id) } })}>
                <Text style={ui.linkText}>Editar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={ui.link} onPress={() => confirmarBorrado(item)}>
                <Text style={[ui.linkText, ui.danger]}>Eliminar</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}
