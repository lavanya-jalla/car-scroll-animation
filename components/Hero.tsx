'use client'
// ALL text (headline + cards) reveals as car passes over it

import { useEffect, useRef } from 'react'
import Image from 'next/image'

const TEXT = 'W E L C O M E   I T Z F I Z Z'

export default function Hero() {
  const outerRef    = useRef<HTMLDivElement>(null)
  const hlWrapRef   = useRef<HTMLDivElement>(null)
  const hlRef       = useRef<HTMLDivElement>(null)
  const carWrapRef  = useRef<HTMLDivElement>(null)
  const aboveRef    = useRef<HTMLDivElement>(null)
  const belowRef    = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let ctx: any
    const boot = async () => {
      const { gsap }          = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      gsap.registerPlugin(ScrollTrigger)

      ctx = gsap.context(() => {
        const chars = Array.from(hlRef.current!.querySelectorAll<HTMLSpanElement>('.ch'))
        const cardIds = ['c1','c2','c3','c4']

        /* Initial states */
        gsap.set(chars, { opacity: 0 })

        /* Position cards relative to band */
        function positionCards() {
          const band  = document.getElementById('band')!
          const stage = document.getElementById('stage')!
          const br    = band.getBoundingClientRect()
          const sr    = stage.getBoundingClientRect()
          const bandTop    = br.top - sr.top
          const bandBottom = bandTop + br.height
          if (aboveRef.current)
            aboveRef.current.style.bottom = (stage.offsetHeight - bandTop + 20) + 'px'
          if (belowRef.current)
            belowRef.current.style.top = (bandBottom + 20) + 'px'
        }
        positionCards()
        window.addEventListener('resize', positionCards)

        /* Scroll timeline — car moves left→right only, text stays in viewport */
        const tl = gsap.timeline({ paused: true })
        tl.fromTo(carWrapRef.current, { x: '-130vw' }, { x: '130vw', ease: 'none', duration: 1 }, 0)

        ScrollTrigger.create({
          trigger: outerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
          animation: tl,
          onUpdate: (self) => {
            const W        = window.innerWidth
            const carW     = carWrapRef.current!.offsetWidth
            const carLeft  = (-1.3 * W) + self.progress * (2.6 * W)
            const carFront  = carLeft + carW
            const carCenter = carLeft + carW * 0.5

            chars.forEach(ch => {
              const r  = ch.getBoundingClientRect()
              gsap.to(ch, { opacity: r.left + r.width / 2 <= carFront ? 1 : 0, duration: .06, overwrite: 'auto' })
            })

            cardIds.forEach(id => {
              const card = document.getElementById(id)!
              const r    = card.getBoundingClientRect()
              const cx   = r.left + r.width / 2
              if (carCenter >= cx) card.classList.add('revealed')
              else card.classList.remove('revealed')
            })
          },
        })

        /* Idle bob */
        gsap.to(carWrapRef.current, { y: -7, duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true })
        window.addEventListener('resize', () => ScrollTrigger.refresh())
      })
    }
    boot()
    return () => ctx?.revert()
  }, [])

  const charSpans = TEXT.split('').map((ch, i) =>
    ch === ' '
      ? <span key={i} style={{ display:'inline-block', width:'0.3em' }} />
      : <span key={i} className="ch" style={{ display:'inline-block' }}>{ch}</span>
  )

  return (
    <>
      <style>{`
        .card::before {
          content:''; position:absolute; top:0; left:0; right:0; bottom:0;
          background:#d0d0d0; transform-origin:right center; transform:scaleX(1);
          transition:transform .15s ease-out; z-index:2; border-radius:14px;
        }
        .card.revealed::before { transform:scaleX(0); }
        .card .pct, .card .lbl { position:relative; z-index:3; }
      `}</style>

      <div ref={outerRef} style={{ height:'500vh', position:'relative' }}>
        <div id="stage" style={{ position:'sticky', top:0, width:'100%', height:'100vh', background:'#d0d0d0', overflow:'hidden' }}>

          {/* Green band */}
          <div id="band" style={{ position:'absolute', left:0, right:0, top:'50%', transform:'translateY(-50%)', background:'#5ae639', overflow:'hidden', zIndex:10 }}>
            <div ref={hlWrapRef} style={{ padding:'35px 2vw', whiteSpace:'nowrap', overflow:'hidden', willChange:'transform', textAlign:'center' }}>
              <div ref={hlRef} style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:'clamp(2rem,5.2vw,5.5rem)', fontWeight:900, color:'#111', letterSpacing:'.08em', lineHeight:1, display:'inline-block', whiteSpace:'nowrap' }}>
                {charSpans}
              </div>
            </div>
            <div style={{ position:'absolute', top:0, left:0, right:0, bottom:0, display:'flex', alignItems:'center', zIndex:20, pointerEvents:'none', overflow:'visible' }}>
              <div ref={carWrapRef} style={{ width:'clamp(300px,32vw,500px)', flexShrink:0, willChange:'transform', transform:'translateX(-130vw)' }}>
                <Image src="/car.png" alt="ITZFIZZ Car" width={500} height={280} priority
                  style={{ width:'100%', height:'auto', display:'block', mixBlendMode:'multiply', filter:'drop-shadow(0 6px 20px rgba(0,0,0,.4))', objectFit:'contain' }}
                />
              </div>
            </div>
          </div>

          {/* Cards above band */}
          <div ref={aboveRef} id="cards-above" style={{ position:'absolute', left:0, right:0, display:'flex', justifyContent:'center', gap:20, zIndex:15, pointerEvents:'none' }}>
            {[
              { id:'c1', bg:'#d4f542', pct:'58%', lbl:'Increase in pick up point use', dark:false },
              { id:'c2', bg:'#2b2b2b', pct:'27%', lbl:'Increase in pick up point use', dark:true },
            ].map(c => (
              <div key={c.id} id={c.id} className="card" style={{ width:220, padding:'22px 22px 18px', borderRadius:14, background:c.bg, position:'relative', overflow:'hidden' }}>
                <div className="pct" style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:'2.6rem', fontWeight:900, lineHeight:1, color: c.dark ? '#fff' : '#111' }}>{c.pct}</div>
                <div className="lbl" style={{ fontSize:'.8rem', color: c.dark ? '#aaa' : '#333', marginTop:6, lineHeight:1.35 }}>{c.lbl}</div>
              </div>
            ))}
          </div>

          {/* Cards below band */}
          <div ref={belowRef} id="cards-below" style={{ position:'absolute', left:0, right:0, display:'flex', justifyContent:'center', gap:20, zIndex:15, pointerEvents:'none' }}>
            {[
              { id:'c3', bg:'#5bc8f5', pct:'23%', lbl:'Decreased in customer phone calls', dark:false },
              { id:'c4', bg:'#f5853a', pct:'40%', lbl:'Decreased in customer phone calls', dark:false },
            ].map(c => (
              <div key={c.id} id={c.id} className="card" style={{ width:220, padding:'22px 22px 18px', borderRadius:14, background:c.bg, position:'relative', overflow:'hidden' }}>
                <div className="pct" style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:'2.6rem', fontWeight:900, lineHeight:1, color:'#111' }}>{c.pct}</div>
                <div className="lbl" style={{ fontSize:'.8rem', color:'#333', marginTop:6, lineHeight:1.35 }}>{c.lbl}</div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  )
}
