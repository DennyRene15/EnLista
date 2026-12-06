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
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Lee SQLite al volver del formulario, después de un alta o una edición.
  useFocusEffect(useCallback(() => {
    let vigente = true;
    setCargando(true);
    setError('');
    void listarTareas(db)
      .then(datos => { if (vigente) setTareas(datos); })
      .catch(() => { if (vigente) setError('No se pudieron leer las tareas.'); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [db]));

  function confirmarBorrado(tarea: Tarea) {
    Alert.alert('Eliminar tarea', tarea.titulo, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        try {
          await eliminarTarea(db, tarea.id);
          setTareas(await listarTareas(db));
          setError('');
        } catch {
          setError('No se pudo actualizar la lista. Vuelve a abrir esta pantalla.');
        }
      }},
    ]);
  }

  return (
    <View style={ui.screen}>
      <Text style={ui.title}>Lista de tareas</Text>
      <Text style={ui.body}>Organiza tus pendientes. Las tareas se guardan en el dispositivo.</Text>
      <Pressable accessibilityRole="button" style={ui.button} onPress={() => router.push('/tarea')}>
        <Text style={ui.buttonText}>+ Nueva tarea</Text>
      </Pressable>
      {error ? <Text accessibilityRole="alert" style={ui.danger}>{error}</Text> : null}
      <FlatList
        data={tareas}
        keyExtractor={tarea => String(tarea.id)}
        ListEmptyComponent={<Text style={ui.body}>{cargando ? 'Cargando…' : error ? '' : 'Todavía no tienes tareas.'}</Text>}
        renderItem={({ item }) => (
          <View style={ui.card}>
            <Text style={ui.task}>{item.titulo}</Text>
            <View style={ui.actions}>
              <Pressable accessibilityRole="button" accessibilityLabel={'Editar ' + item.titulo} style={ui.link}
                onPress={() => router.push({ pathname: '/tarea', params: { id: String(item.id) } })}>
                <Text style={ui.linkText}>Editar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={'Eliminar ' + item.titulo}
                style={ui.link} onPress={() => confirmarBorrado(item)}>
                <Text style={[ui.linkText, ui.danger]}>Eliminar</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}
