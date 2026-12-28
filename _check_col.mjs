import { createClient } from '@supabase/supabase-js';
const url = 'https://xybmkphiedcrpzclbqxh.supabase.co';
const anon = 'sb_publishable_IHw0YIXcl25UVoSskl2nYw_ogrIuEeV';
const sb = createClient(url, anon);
const { data, error, count } = await sb.from('collections').select('id,type,title,subtitle,cover,note,link,rating,category,order', { count: 'exact' });
console.log('ERR:', error ? error.message : 'none');
console.log('COUNT:', count);
console.log('ROWS:', JSON.stringify(data, null, 2));
