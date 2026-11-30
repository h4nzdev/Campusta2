import { describe, expect, it } from 'vitest'
import { buildScanUrl, resolveLocationInput } from '../src/features/qr/qr'
import { buildSeedLocations } from '../scripts/seed-data'
const locations = buildSeedLocations(), origin = 'https://campusta.example'
describe('location QR',()=>{
  it.each([[buildScanUrl('USPF-LAB-201',origin),'ok'],['uspf-lab-201','ok'],['https://elsewhere.example/app/report?location=USPF-LAB-201','external'],[origin+'/other?location=USPF-LAB-201','invalid'],['USPF-OFF-02','inactive'],['missing','unknown'],['','empty']])('%s → %s',(value,status)=>expect(resolveLocationInput(value,{origin,locations}).status).toBe(status))
})
it('persists the full reviewed, assigned, returned and verified repair with ownership and evidence checks',async()=>{
  const {createWorkflow} = await import('../src/services/ticketWorkflow.js')
  const {buildSeedState} = await import('../scripts/seed-data.js')
  const r = createWorkflow(buildSeedState())
    const {id} = await r.submitReport({reporterId:'u-student',locationId:locations[0].id,categoryId:'cat-it',title:'Projector not responding',description:'The classroom projector does not turn on.'})
    const admin={actorId:'u-admin'}, staff={actorId:'u-personnel'}
    await r.reviewTicket(id,{...admin,priority:'High'});await r.assignTicket(id,{...admin,personnelId:staff.actorId})
    await expect(r.returnForWork(id,{...admin,reason:'Something missing'})).rejects.toThrow()
    await expect(r.startWork(id,{actorId:'u-p2'})).rejects.toThrow()
    await r.startWork(id,staff);await r.addWorkNote(id,{...staff,notes:'Checking power supply.'})
    const resolution={...staff,notes:'Power supply replaced and image confirmed.',attachment:{name:'proof.png',type:'image/png',previewUrl:'data:image/png;base64,iVBORw0KGgo='}}
    await expect(r.submitResolution(id,{...resolution,attachment:null})).rejects.toThrow()
    await r.submitResolution(id,resolution);await expect(r.startWork(id,staff)).rejects.toThrow();await expect(r.closeTicket(id,staff)).rejects.toThrow();await expect(r.returnForWork(id,{...admin,reason:''})).rejects.toThrow()
    await r.returnForWork(id,{...admin,reason:'Please verify with a second laptop.'});await r.submitResolution(id,resolution);await r.closeTicket(id,admin)
    const saved=r.getState();expect(saved.tickets.find(t=>t.id===id).status).toBe('Closed');expect(saved.updates.filter(u=>u.ticketId===id).length).toBe(9);expect(saved.notifications.some(n=>n.ticketId===id&&n.recipientId==='u-student'&&n.title==='Ticket closed')).toBe(true)
})
