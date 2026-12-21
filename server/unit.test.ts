import {expect,it} from 'vitest'
import {maxBytes} from '../shared.ts'
it('limits source to two MiB',()=>expect(maxBytes).toBe(2097152))
import {domain,link} from './links.ts'
import {clean} from './privacy.ts'
it('normalizes and defangs without secrets',()=>{
 expect(domain('a.example.co.uk')).toBe('example.co.uk')
 expect(link('https://%65xample.com/a?token=hidden','https://other.com')).toMatchObject({masked:true,mismatch:true,excerpt:'Displayed other[.]com → hxxps://example[.]com (obfuscated)'})
 expect(link('http://%')).toBeUndefined()
 expect(clean('a@example.com token=privatevalue')).not.toContain('privatevalue')
})
