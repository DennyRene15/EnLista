import { useEffect, useRef, useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput } from 'react-native';
import { buscarTarea, crearTarea, editarTarea } from '../src/database';
import { ui } from '../src/ui';

export default function Formulario() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id !== undefined;
  const [titulo, setTitulo] = useState('');
  const [cargando, setCargando] = useState(editando);
  const [bloqueado, setBloqueado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const enCurso = useRef(false);

  useEffect(() => {
    if (id === undefined) return;
    let vigente = true;
    void buscarTarea(db, Number(id))
      .then(tarea => {
        if (!vigente) return;
        if (tarea) setTitulo(tarea.titulo);
        else { setBloqueado(true); setError('No se encontró esa tarea.'); }
      })
      .catch(() => {
        if (vigente) { setBloqueado(true); setError('No se pudo abrir la tarea.'); }
      })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [db, id]);

  async function guardar() {
    if (cargando || bloqueado || enCurso.current) return;
    const limpio = titulo.trim();
    if (!limpio) { setError('Escribe el nombre de la tarea.'); return; }
    enCurso.current = true;
    setGuardando(true);
    setError('');
    try {
      if (id === undefined) await crearTarea(db, limpio);
      else {
        const resultado = await editarTarea(db, Number(id), limpio);
        if (!resultado.changes) {
          setBloqueado(true);
          setError('La tarea ya no existe.');
          return;
        }
      }
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch {
      setError('No se pudo guardar. Inténtalo de nuevo.');
    } finally {
      enCurso.current = false;
      setGuardando(false);
    }
  }

  const deshabilitado = cargando || bloqueado || guardando;
  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: editando ? 'Editar tarea' : 'Nueva tarea' }} />
      <Text style={ui.title}>{editando ? 'Editar tarea' : 'Nueva tarea'}</Text>
      <Text style={ui.body}>Nombre de la tarea</Text>
      <TextInput accessibilityLabel="Nombre de la tarea" style={ui.input} value={titulo}
        editable={!deshabilitado} maxLength={100} returnKeyType="done"
        placeholder={cargando ? 'Cargando…' : 'Ejemplo: Revisar apuntes'} placeholderTextColor="#65738C"
        onChangeText={setTitulo} onSubmitEditing={() => { void guardar(); }} />
      {error ? <Text accessibilityRole="alert" style={ui.danger}>{error}</Text> : null}
      <Pressable accessibilityRole="button" disabled={deshabilitado}
        style={[ui.button, deshabilitado && ui.disabled]} onPress={() => { void guardar(); }}>
        <Text style={ui.buttonText}>{guardando ? 'Guardando…' : 'Guardar'}</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}
