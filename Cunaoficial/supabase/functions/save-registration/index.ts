import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const formData = await req.formData()
    
    // Obtener datos del formulario con todos los nuevos campos
    const registrationData = {
      nombre_completo: formData.get('nombreCompleto'),
      nombre_pareja: formData.get('nombrePareja'),
      talla_playera: formData.get('tallaPlayera'),
      talla_playera_pareja: formData.get('tallaPlayeraPareja'),
      numero_celular: formData.get('numeroCelular'),
      correo_electronico: formData.get('correoElectronico'),
      categoria: formData.get('categoria'),
      ya_afiliado: formData.get('yaAfiliado'),
      es_foraneo: formData.get('esForaneo'),
      dia_bloquear: formData.get('diaBloquear'),
      horario_bloquear: formData.get('horarioBloquear'),
      disponibilidad_mananas: formData.get('disponibilidadMananas'),
      torneo_id: formData.get('torneoId'),
      torneo_nombre: await getTournamentName(formData.get('torneoId'), supabaseClient),
      estado: 'pendiente',
      fecha_registro: new Date().toISOString(),
      // Campos legacy para compatibilidad
      email: formData.get('correoElectronico'),
      telefono: formData.get('numeroCelular'),
      club: 'CUNA', // Valor por defecto
      nombre_companero: formData.get('nombrePareja')
    }

    // Insertar en la base de datos
    const { data, error } = await supabaseClient
      .from('tournament_registrations')
      .insert([registrationData])
      .select()

    if (error) {
      throw error
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Registro guardado exitosamente',
        data: data[0]
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: 'Error al guardar el registro: ' + error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})

async function getTournamentName(tournamentId, supabaseClient) {
  try {
    const { data, error } = await supabaseClient
      .from('tournaments')
      .select('name')
      .eq('id', tournamentId)
      .single()
    
    if (error || !data) {
      return 'Torneo Desconocido'
    }
    
    return data.name
  } catch {
    return 'Torneo Desconocido'
  }
}