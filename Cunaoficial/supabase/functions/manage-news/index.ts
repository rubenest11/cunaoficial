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
    const newsId = url.searchParams.get('id')

    switch (req.method) {
      case 'GET':
        // Obtener todas las noticias o una específica
        let query = supabaseClient
          .from('news')
          .select(`
            *,
            tournaments:tournament_id(id, name),
            venues:venue_id(id, name)
          `)
        
        if (newsId) {
          query = query.eq('id', newsId).single()
        } else {
          // Solo mostrar noticias publicadas en la vista pública
          const isPublic = url.searchParams.get('public') === 'true'
          if (isPublic) {
            query = query.eq('published', true)
          }
          query = query.order('created_at', { ascending: false })
        }

        const { data: news, error: getError } = await query

        if (getError) throw getError

        return new Response(
          JSON.stringify({ success: true, data: news }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'POST':
        // Crear nueva noticia
        const createData = await req.json()
        
        const { data: newNews, error: createError } = await supabaseClient
          .from('news')
          .insert([{
            title: createData.title,
            story: createData.story,
            tournament_id: createData.tournament_id || null,
            venue_id: createData.venue_id || null,
            images: createData.images || [],
            category: createData.category || 'General',
            author: createData.author || 'Equipo CUNA',
            published: createData.published !== undefined ? createData.published : true
          }])
          .select(`
            *,
            tournaments:tournament_id(id, name),
            venues:venue_id(id, name)
          `)
          .single()

        if (createError) throw createError

        return new Response(
          JSON.stringify({ success: true, data: newNews, message: 'Noticia creada exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 201 
          }
        )

      case 'PUT':
        // Actualizar noticia existente
        if (!newsId) {
          return new Response(
            JSON.stringify({ error: 'ID de la noticia requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const updateData = await req.json()
        
        const { data: updatedNews, error: updateError } = await supabaseClient
          .from('news')
          .update({
            title: updateData.title,
            story: updateData.story,
            tournament_id: updateData.tournament_id || null,
            venue_id: updateData.venue_id || null,
            images: updateData.images || [],
            category: updateData.category,
            author: updateData.author,
            published: updateData.published !== undefined ? updateData.published : true,
            updated_at: new Date().toISOString()
          })
          .eq('id', newsId)
          .select(`
            *,
            tournaments:tournament_id(id, name),
            venues:venue_id(id, name)
          `)
          .single()

        if (updateError) throw updateError

        return new Response(
          JSON.stringify({ success: true, data: updatedNews, message: 'Noticia actualizada exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'DELETE':
        // Eliminar noticia
        if (!newsId) {
          return new Response(
            JSON.stringify({ error: 'ID de la noticia requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const { error: deleteError } = await supabaseClient
          .from('news')
          .delete()
          .eq('id', newsId)

        if (deleteError) throw deleteError

        return new Response(
          JSON.stringify({ success: true, message: 'Noticia eliminada exitosamente' }),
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