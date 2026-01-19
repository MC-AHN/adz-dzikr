// hono-server.js

import { Hono } from 'hono';
import { serve } from '@hono/node-server'; 

const app = new Hono();
const PORT = 4000; // Menggunakan port 4000 sesuai permintaan browser Anda

// Middleware untuk mengizinkan semua akses (CORS) dari domain lain
app.use('*', async (c, next) => {
    c.res.headers.set('Access-Control-Allow-Origin', '*'); 
    await next();
});

// Endpoint Proxy Audio
app.get('/proxy/:nomorAyat', async (c) => {
    
    const nomorAyat = c.req.param('nomorAyat');
    
    // 1. Pengecekan KETAT (untuk mengatasi log undefined.mp3)
    if (!nomorAyat || nomorAyat === 'undefined' || isNaN(parseInt(nomorAyat))) {
        console.error("❌ ERROR SERVER: Nomor ayat gagal diambil dari rute:", nomorAyat);
        return c.text('Error: Nomor ayat tidak valid atau hilang.', 400);
    }

    const baseUrl = c.req.query('base_url'); 
    
    if (!baseUrl) {
        return c.text('Error: Parameter base_url tidak ditemukan.', 400);
    }
    
const externalUrl = `${baseUrl}/${nomorAyat}.mp3`;

    console.log(`[Hono Proxy] Meneruskan ke: ${externalUrl}`);

    try {
        const externalResponse = await fetch(externalUrl);

        if (!externalResponse.ok) {
            return c.text(`Gagal mengambil file: ${externalResponse.status}`, externalResponse.status);
        }

        // 2. Solusi ArrayBuffer (untuk mengatasi OpaqueResponseBlocking)
        const audioBuffer = await externalResponse.arrayBuffer();
        const contentLength = externalResponse.headers.get('content-length');

        const headers = new Headers();
        headers.set('Content-Type', 'audio/mpeg');
        headers.set('Access-Control-Allow-Origin', '*'); 
        
        // Tambahkan Content-Length yang akurat
        if (contentLength) {
             headers.set('Content-Length', contentLength);
        } else {
             headers.set('Content-Length', audioBuffer.byteLength.toString());
        }

        const newResponse = new Response(audioBuffer, {
            status: externalResponse.status,
            headers: headers
        });
        
        return newResponse;

    } catch (error) {
        console.error("Error proxy audio:", error);
        return c.text('Gagal memproses permintaan audio.', 500);
    }
});

// Jalankan server
serve({
    fetch: app.fetch,
    port: PORT
}, (info) => {
    console.log(`Server Proxy Audio Hono berjalan di http://localhost:${info.port}`);
});