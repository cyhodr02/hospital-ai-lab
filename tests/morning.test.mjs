import test from 'node:test';
import assert from 'node:assert/strict';
import { seoulDate, inDeliveryWindow, validEmail, validateEdition, makeMail } from '../supabase/functions/_shared/morning.mjs';
const now = new Date('2026-12-29T22:00:00Z');
function fixture() {
  return {
    date:'2026-12-30', sample:false, status:'ready', verification_version:2, facts_verified:true, rights_review_passed:true,
    verified_at:'2026-12-30T06:50:00+09:00', cutoff_at:'2026-12-30T06:00:00+09:00', pages:2, pdf_sha256:'a'.repeat(64),
    qa:{pages:2,a4:true,text_extracted:true,fonts_embedded:true,links_checked:true,no_overlap:true,no_clipping:true,flower_checked:true,history_checked:true,rendered_pages:[1,2],reviewed_by:'test-only'},
    dedup:{days_checked:14,passed:true},
    articles:['sports','economy','society','life','world','science','editorial'].map(category=>({
      category,title:'Synthetic test',body:'Synthetic test — never publish',url:'https://example.com/source',published_at:'2026-12-29T12:00:00+09:00',verified_at:'2026-12-30T06:40:00+09:00',
      opinion:category==='editorial',rights_basis:category==='editorial'?'original_opinion':'independent_factual_summary',copied_expression:false,third_party_media:false,
      evidence:[{url:'https://example.com/source',claim:'test claim',support:'test support',opened:true,checked_at:'2026-12-30T06:30:00+09:00',risk:'finance',primary:true}],
    })),
    history:{month_day:'12-30',year:1900,title:'test',body:'test',source:'test museum',url:'https://example.com/history',evidence:'test'},
    weather:{provider:'기상청',url:'https://example.com/weather',checked_at:'2026-12-30T06:30:00+09:00',evidence:'test',today:'2026-12-30',tomorrow:'2026-12-31'},
    small_practice:'synthetic practice',share_text:'Synthetic text',
  };
}
test('KST midnight and delivery boundary',()=>{
  assert.equal(seoulDate(new Date('2026-12-29T15:00:00Z')),'2026-12-30');
  assert.equal(inDeliveryWindow(new Date('2026-12-29T21:59:59Z')),false);
  assert.equal(inDeliveryWindow(now),true);
  assert.equal(inDeliveryWindow(new Date('2026-12-29T23:00:00Z')),false);
});
test('valid email excludes header injection',()=>{
  assert(validEmail('reader@example.com')); assert(!validEmail('a@example.com\r\nBcc: b@example.com'));
});
test('complete evidence passes structural contract',()=>assert.equal(validateEdition(fixture(),now).date,'2026-12-30'));
for (const [name,mutate] of [
  ['old edition',m=>m.date='2026-12-29'], ['sample',m=>m.sample=true], ['missing rights review',m=>delete m.rights_review_passed],
  ['future check',m=>m.verified_at='2026-12-30T08:00:00+09:00'], ['one page not rendered',m=>m.qa.rendered_pages=[1]],
  ['missing primary source',m=>m.articles[0].evidence[0].primary=false], ['unopened source',m=>m.articles[0].evidence[0].opened=false],
  ['72h stale',m=>m.articles[0].published_at='2026-12-25T10:00:00+09:00'], ['unsafe URL',m=>m.articles[0].url='javascript:alert(1)'],
  ['copied media',m=>m.articles[0].third_party_media=true], ['no dedup',m=>m.dedup.passed=false], ['wrong history day',m=>m.history.month_day='12-28'],
]) test(`blocks ${name}`,()=>{const m=fixture();mutate(m);assert.throws(()=>validateEdition(m,now));});
test('one recipient, attachment, escaped HTML, separate unsubscribe token',()=>{
  const m=fixture();m.share_text='<img src=x onerror=alert(1)>';
  const mail=makeMail(m,{email:'reader@example.com',stop_token:'stop'},'base64','https://example.com/unsubscribe');
  assert.deepEqual(mail.to,['reader@example.com']);assert.equal(mail.attachments.length,1);
  assert(!mail.html.includes('<img'));assert(mail.html.includes('?stop=stop'));
  assert.equal(mail.headers['List-Unsubscribe-Post'],'List-Unsubscribe=One-Click');
});
