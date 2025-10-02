import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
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

    // Verificar token de autorización para operaciones que no sean GET
    if (req.method !== 'GET') {
      const authHeader = req.headers.get('Authorization')
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return new Response(
          JSON.stringify({ error: 'Token de autorización requerido' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 401 
          }
        )
      }

      const token = authHeader.replace('Bearer ', '')
      try {
        const decoded = JSON.parse(atob(token))
        if (decoded.expires < Date.now()) {
          throw new Error('Token expirado')
        }
      } catch {
        return new Response(
          JSON.stringify({ error: 'Token inválido' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 401 
          }
        )
      }
    }

    const url = new URL(req.url)
    const tournamentId = url.searchParams.get('id')

    switch (req.method) {
      case 'GET':
        // Obtener todos los torneos o uno específico
        let query = supabaseClient.from('tournaments').select('*')
        
        if (tournamentId) {
          query = query.eq('id', tournamentId).single()
        } else {
          query = query.order('date_start', { ascending: true })
        }

        const { data: tournaments, error: getError } = await query

        if (getError) throw getError

        return new Response(
          JSON.stringify({ success: true, data: tournaments }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'POST':
        // Crear nuevo torneo
        const createData = await req.json()
        
        const { data: newTournament, error: createError } = await supabaseClient
          .from('tournaments')
          .insert([{
            name: createData.name,
            date_start: createData.date_start,
            date_end: createData.date_end,
            venue: createData.venue,
            description: createData.description,
            image_url: createData.image_url,
            categories: createData.categories,
            prizes: createData.prizes,
            status: createData.status || 'proximo',
            registration_enabled: createData.registration_enabled !== undefined ? createData.registration_enabled : true
          }])
          .select()
          .single()

        if (createError) throw createError

        return new Response(
          JSON.stringify({ success: true, data: newTournament, message: 'Torneo creado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 201 
          }
        )

      case 'PUT':
        // Actualizar torneo existente
        if (!tournamentId) {
          return new Response(
            JSON.stringify({ error: 'ID del torneo requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const updateData = await req.json()
        
        const { data: updatedTournament, error: updateError } = await supabaseClient
          .from('tournaments')
          .update({
            name: updateData.name,
            date_start: updateData.date_start,
            date_end: updateData.date_end,
            venue: updateData.venue,
            description: updateData.description,
            image_url: updateData.image_url,
            categories: updateData.categories,
            prizes: updateData.prizes,
            status: updateData.status,
            registration_enabled: updateData.registration_enabled !== undefined ? updateData.registration_enabled : true,
            updated_at: new Date().toISOString()
          })
          .eq('id', tournamentId)
          .select()
          .single()

        if (updateError) throw updateError

        return new Response(
          JSON.stringify({ success: true, data: updatedTournament, message: 'Torneo actualizado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'DELETE':
        // Eliminar torneo
        if (!tournamentId) {
          return new Response(
            JSON.stringify({ error: 'ID del torneo requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const { error: deleteError } = await supabaseClient
          .from('tournaments')
          .delete()
          .eq('id', tournamentId)

        if (deleteError) throw deleteError

        return new Response(
          JSON.stringify({ success: true, message: 'Torneo eliminado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      default:
        return new Response(
          JSON.stringify({ error: 'Método no permitido' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 405 
          }
        )
    }
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})