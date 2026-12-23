// Mathematical Aquarium: every shape is computed here, point by point, on the graphics card.
const K_SPINE = 24, MAX_PRED = 6, MAX_FOOD = 6;

const COMMON = `#version 300 es
precision highp float; precision highp int;
const float PI=3.14159265359;
uniform vec3 cam,cR,cU,cF; uniform vec2 pj; uniform float hpx,focus,T,day; uniform vec4 wv; uniform float wa,clr;
out vec3 C; out float soft;
float P0(float x,float y){return pow(max(x,1e-7),y);}
float hash(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
vec2 ex(float a){return vec2(cos(a),sin(a));}
float sq(float x){return x*x;}
float bump(float x,float w){return exp(-sq(x/w));}
// Seabed relief and the net of light cast by the surface
float ground(vec2 p){return -4.3+.42*sin(.55*p.x+.4)*cos(.48*p.y)+.22*sin(1.3*p.x-.7*p.y)+.1*sin(2.9*p.y+1.7*p.x)+.035*sin(9.*p.x+4.*sin(1.1*p.y));}
float caus(vec2 p){float a=sin(p.x*1.7+T*.8+1.4*sin(p.y*1.3-T*.5)),b=sin(p.y*1.9-T*.7+1.3*sin(p.x*1.5+T*.6));return P0(1.-abs(a+b)*.5,5.);}
// Fades whatever covers the creature being followed
float clear_(vec3 w){vec3 r=w-cam;float d=max(dot(r,cF),.2),l=length(r-cF*d)/d;return 1.-clr*(d<focus?.93:.62)*(1.-smoothstep(.10,.42,l));}
// Projection, fog, depth blur and the ripple from a tap
void emit(vec3 w,vec3 col,float A,float sz){
  vec3 e=w-wv.xyz;float l=length(e)+1e-3;w+=e/l*wa*exp(-sq((l-wv.w)/.45));
  vec3 r=w-cam;float d=dot(r,cF);
  bool bad=any(isnan(w))||any(isinf(w))||any(isnan(col))||isnan(A)||isinf(A);
  if(bad||!(d>=.2)||!(A>0.)){gl_Position=vec4(3,3,0,1);gl_PointSize=1.;C=vec3(0);soft=0.;return;}
  gl_Position=vec4(dot(r,cR)*pj.x,dot(r,cU)*pj.y,0,d);
  float b=sz*hpx*pj.y/d,coc=min(abs(1./d-1./focus)*hpx*.05,hpx*.03);
  float s=sqrt(sq(max(b,1.35))+coc*coc);
  A*=min(1.,b*b/(s*s))*smoothstep(.2,1.3,d);
  float fog=exp(-.050*max(d-3.,0.));
  col=mix(col,vec3(.10,.50,.95),(1.-fog)*.5);
  C=clamp(col*A*fog,0.,40.);
  gl_PointSize=clamp(s*1.25,1.,64.); soft=clamp(coc/6.,0.,1.);
}
`;

const CREATURE = COMMON + `
uniform vec3 sp[${K_SPINE}],ref,hit; uniform vec3 mouth; uniform float L,ext,t,N,al,roll,fl,bt,hue,puff,em,ap; uniform int kind;
void path(float v,out vec3 P,out vec3 D){
  float g=clamp(v/ext,0.,.9999)*float(${K_SPINE - 1});int k=int(g);float f=g-float(k);
  vec3 b=sp[k],c=sp[min(k+1,${K_SPINE - 1})],a=k==0?2.*b-c:sp[k-1],d=k>=${K_SPINE - 2}?2.*c-b:sp[k+2];
  vec3 q1=c-a,q2=2.*a-5.*b+4.*c-d,q3=3.*b-a-3.*c+d;
  P=.5*(2.*b+q1*f+q2*f*f+q3*f*f*f);D=normalize(q1+2.*q2*f+3.*q3*f*f+1e-6);
  if(v<0.)P+=D*v*L; else if(v>ext)P+=D*(v-ext)*L;
}
// Integer hash, so no precision is lost
float hi(int n,int k){uint x=uint(n)*747796405u+uint(k)*2891336453u;x=((x>>((x>>28u)+4u))^x)*277803737u;return float(((x>>22u)^x)&0xffffffu)/16777215.;}
vec3 spin(vec3 c,float a){float k=.57735,q=cos(a);vec3 n=vec3(k);return max(c*q+cross(n,c)*sin(a)+n*dot(n,c)*(1.-q),0.);}

// Octopus arm: built by adding up the angle psi; as psi grows towards the tip, the curve coils
float psi(float q,float k,float t){return 1.28-2.0*q-4.6*P0(q,4.)*(.55+.6*hash(k*3.7))+.42*smoothstep(0.,.45,q)*sin(5.*q-1.7*t+2.4*k);}
vec2 arm(float q,float k,float t){vec2 a=vec2(.055,.40);float d=q/14.;for(int j=0;j<14;j++){float x=(float(j)+.5)*d;a+=.74*d*ex(psi(x,k,t));}return a;}
float az(float q,float k,float t){return 2.*PI*(k+.5)/8.+.45*q*sin(2.*q-.8*t+1.7*k);}
void main(){
  int id=gl_VertexID;float i=float(id),p=i/N,s=0.,u=0.,h=0.,v=0.,A=.6,hs=hash(i);
  vec3 c1=vec3(1),c2=vec3(1);float mixc=0.;
  if(kind==0){ // Veil
    s=P0(p,1.35);float th=2.*PI*fract(i/46.07),w=sin(9.*s-3.*t),m=id%3==0?.45:1.;
    float r=m*(1.+.2*w)*(.07*bump(20.*s-1.1,1.)+.085*sq(sin(7.5*s))+.13*P0(s,5.)+.012);
    u=r*cos(th)+.035*s*sin(7.*s-2.*t);h=r*sin(th);v=s+.24*P0(s,7.)*sq(cos(th));
    A=.62*(.75+.25*sin(th))*(1.-.35*s);c1=vec3(.02,1.,.72);c2=vec3(.25,.22,1.);mixc=s;
  }else if(kind==1){ // Jellyfish
    float c=sin(2.4*t);int m=id%8;
    if(m<3){float ph=1.75*sqrt(p),th=2.*PI*fract(i/121.14),r=.2*sin(ph)*(1.-.15*c*ph);
      u=r*cos(th);h=r*sin(th);v=.17*(1.-cos(ph))*(1.+.25*c)+.008*ph*ph*ph*cos(8.*th);s=.1;
      A=.5+.5*smoothstep(1.2,1.75,ph)+.35*P0(abs(cos(4.*th)),14.);}
    else if(m==3){float th=2.*PI*fract(i/77.3),q=p;float r=(.035+.055*abs(cos(2.*th)))*(1.-.12*c);u=r*cos(th)*(.75+.25*cos(6.28*q));h=r*sin(th)*(.75+.25*cos(6.28*q));v=.085+.03*sin(6.28*q);A=.40;s=.35;}
    else if(m==4){float q=p,k=float((id/8)%4),a=k*PI*.5+.4,w=(fract(i/8./23.)-.5);float r=.045*(1.-.5*q);
      u=r*cos(a)+.05*(1.-.6*q)*w*cos(a+1.57+3.*sin(5.*q-2.4*t+k))+.05*q*sin(6.*q-2.4*t+k);h=r*sin(a)+.05*(1.-.6*q)*w*sin(a+1.57+3.*sin(5.*q-2.4*t+k))+.03*q*cos(5.*q-2.*t+k);v=.12+.72*q+.02*sin(40.*q);A=.75*(1.-.7*q);s=.5*q+.2;}
    else{float k=float((id/8)%28),q=p,a=2.*PI*k/28.,r=.165*(1.-.62*q)*(1.-.2*c*(1.-q));
      u=r*cos(a)+.07*q*sin(8.*q-2.4*t+k);h=r*sin(a)+.07*q*cos(7.*q-2.4*t+1.7*k);v=.175+q*(.8+.3*sin(2.6*k));A=.7*(1.-.85*q);s=.3+.7*q;}
    c1=vec3(1.,.30,.22);c2=vec3(.95,.06,.75);mixc=s;
  }else if(kind==2){ // Manta ray
    if(p<.86){float a=2.*fract(i/97.03)-1.,q=p/.86,b=abs(a),f=sin(2.*t-2.*b);
      float th=.045*P0(1.-b,1.4)*sqrt(max(q*(1.-q),0.))*2.;float sd=id/97%2==0?1.:-.7;
      u=.42*a*(1.-.12*f*f);h=.26*a*a*f+sd*th;v=.05+.3*P0(b,1.4)+.4*q*P0(1.-b,.75);
      A=.5+.45*smoothstep(.05,0.,q)+.3*smoothstep(.95,1.,q)+.35*bump(b,.05);
      if(sd>0.)A*=.55+.9*smoothstep(.25,.75,.5+.5*sin(26.*a)*sin(30.*q+3.*b));s=b;}
    else{float q=(p-.86)/.14,e=id%2==0?1.:-1.;
      if(q<.25){q*=4.;float w=2.*PI*fract(i/19.1);u=e*(.055+.014*sin(PI*q)+.009*cos(w)*(1.-.5*q));v=.085-.10*q;h=.009*sin(w)-.02*q;A=.26;}
      else{q=(q-.25)/.75;float w=2.*PI*fract(i/11.3),r=.008*(1.-q);u=.05*q*sin(6.*q-2.5*t)+r*cos(w);h=r*sin(w);v=.44+.75*q;A=.5*(1.-.7*q);}s=.2;}
    c1=vec3(.62,.16,1.);c2=vec3(.02,.72,1.);mixc=s;
  }else if(kind==3){ // Sea turtle
    float f=sin(2.*t),g=cos(2.*t);
    if(p<.5){float r=sqrt(p/.5),a=2.*PI*fract(i*.61803399);u=.27*r*cos(a);v=.44+.33*r*sin(a)+.02*r*cos(a)*cos(a);h=.17*P0(max(1.-r*r,0.),.62);
      float cx=u/.27,cy=(v-.44)/.33;vec2 q=vec2(cx*2.6,cy*3.1+.5*step(.5,fract(floor(cx*2.6+.5)*.5)));vec2 w=abs(fract(q+.5)-.5);
      A=.30+1.0*smoothstep(.40,.5,max(w.x,w.y))+.6*smoothstep(.93,1.,r);s=.0;}
    else if(p<.6){float r=sqrt((p-.5)/.1),a=2.*PI*fract(i*.61803399);u=.25*r*cos(a);v=.44+.31*r*sin(a);h=-.055*(1.-r*r);A=.35;s=.5;}
    else if(p<.83){float e=id%2==0?1.:-1.,q=(p-.6)/.23,w=2.*fract(i/2./17.07)-1.;float fi=.75*f*q+.12;
      float ch=.095*sqrt(max(1.-q*q*.97,0.))*(1.-.25*q)*(.45+.55*smoothstep(0.,.35,q));
      A=0.;u=e*(.2+.5*q*cos(fi)*(1.-.12*q));h=.02+.46*q*sin(fi)+w*ch*.55*g*q;v=.20+.30*q*q+w*ch+.05*q*g;A=.62+.4*smoothstep(.8,1.,abs(w));s=.7;}
    else if(p<.91){float e=id%2==0?1.:-1.,q=(p-.83)/.08,w=2.*fract(i/2./13.07)-1.,ch=.05*sqrt(max(1.-q*q*.9,0.));
      u=e*(.13+.15*q);h=-.01+.05*q*sin(2.*t+1.5);v=.70+.15*q+w*ch;A=.62;s=.7;}
    else{float q=(p-.91)/.09,ph=PI*q,a=2.*PI*fract(i*.61803399);float r=.052*sin(ph)*(1.+.25*q);u=r*cos(a);h=.03+r*sin(a)*.9;v=.045-.09*cos(ph)+.05*q;A=.85+1.5*bump(abs(cos(a))-.95,.08)*bump(q-.42,.07);s=.4;}
    c1=vec3(.10,1.,.28);c2=vec3(1.,.74,.08);mixc=s;
  }else if(kind==4){ // Octopus
    float br=1.+.06*sin(2.*t);
    if(p<.27){float q=p/.27,ph=PI*.90*q,a=2.*PI*fract(i/97.07);float r=(.150*P0(sin(ph),.9)+.012*smoothstep(.75,1.,q))*br*(1.+.05*sin(3.*a+2.*q));
      v=.18-.18*cos(ph);float ln=1.-v/.36;u=r*cos(a);h=r*sin(a)*1.05-.17*ln*ln+.02;
      float sk=sin(11.*a+4.*sin(7.*q))*sin(24.*q+3.*sin(2.*a));A=.34+.55*smoothstep(.35,.8,sk);}
    else if(p<.32){float q=(p-.27)/.05,a=2.*PI*fract(i/53.07),r=.088+.016*sin(PI*q);u=r*cos(a);h=.02+r*sin(a);v=.33+.10*q;A=.30;}
    else if(p<.36){float q=(p-.32)/.04,e=id%2==0?1.:-1.,a=2.*PI*fract(i*.61803);vec2 d=ex(a)*sqrt(q);float dome=sqrt(max(0.,1.-q));
      u=e*(.066+.030*dome+.012*d.x);h=.062+.034*d.x+.012*dome;v=.355+.034*d.y;A=.35+1.3*smoothstep(.72,1.,q)+3.*step(abs(d.y),.20)*step(abs(d.x),.75);}
    else if(p<.48){int k=id%8;float q=.40*sqrt((p-.36)/.12),f=fract(i/8./23.07),K0=float(k),K1=float((k+1)%8);vec2 a=arm(q,K0,t),b=arm(q,K1,t),m=mix(a,b,f);
      float z0=az(q,K0,t),z1=az(q,K1,t);if(z1<z0-1.)z1+=2.*PI;float z=mix(z0,z1,f),sg=1.-.30*sin(PI*f)*smoothstep(.0,.4,q);u=m.x*sg*cos(z);h=m.x*sg*sin(z);v=m.y-.03*sin(PI*f)*q;A=.20+.5*smoothstep(.975,1.,q/.40)+.2*step(.44,abs(f-.5));}
    else if(p<.82){int k=id%8;float K0=float(k),q=(p-.48)/.34,w=2.*PI*fract(i/8./23.07),r=.052*P0(1.-q,.85)+.004,z=az(q,K0,t),ps=psi(q,K0,t);vec2 a=arm(q,K0,t),n=vec2(-sin(ps),cos(ps));
      a+=n*r*sin(w);vec2 d=ex(z),b=vec2(-d.y,d.x);u=a.x*d.x+b.x*r*cos(w);h=a.x*d.y+b.y*r*cos(w);v=a.y;A=.62+.45*smoothstep(.0,-.8,sin(w))*step(.5,fract(q*17.));s=q;}
    else{int k=id%8,m=(id/8)%28;float K0=float(k),q=.10+.031*float(m),e=(id/224)%2==0?1.:-1.,w=2.*PI*fract(i*.61803),r=.052*P0(1.-q,.85)+.004,z=az(q,K0,t),ps=psi(q,K0,t),rr=.34*r;
      vec2 a=arm(q,K0,t),n=vec2(-sin(ps),cos(ps)),T2=ex(ps);a+=n*r*1.02+T2*rr*cos(w);vec2 d=ex(z),b=vec2(-d.y,d.x);float o=e*r*.52+rr*sin(w);u=a.x*d.x+b.x*o;h=a.x*d.y+b.y*o;v=a.y;A=.62;s=2.;}
    mixc=s>1.5?1.:.30+.42*sin(8.*v-1.3*t+2.*sin(5.*u+t*.4))*(1.-.4*s)+.25*s;c1=vec3(1.,.20,.03);c2=vec3(1.,.62,.16);if(s<1.5)c2=vec3(.92,.05,.52);
  }else if(kind==5){ // Seahorse
    if(p<.74){float q=p/.74;vec2 c,n;float r,rg;
      if(q<.55){float x=q/.55;c=vec2(.085*sin(PI*x)*(.6+.4*x)-.01,.12+.6*x);float dx=.085*PI*cos(PI*x)*(.6+.4*x)+.034*sin(PI*x);n=normalize(vec2(.6,-dx));r=.028+.075*P0(sin(PI*min(x*.95+.03,1.)),1.4);rg=fract(x*13.);}
      else{float x=(q-.55)/.45,a=3.1*PI*P0(x,.9)*(1.+.04*sin(t)),R=.15*exp(-.2*a);c=vec2(-.01+.15,.72)+R*vec2(-cos(a),sin(a));n=vec2(-cos(a),sin(a))*-1.;r=.032*exp(-.17*a);rg=fract(x*22.);}
      float a=2.*PI*fract(i/33.07);r*=1.+.10*cos(6.*a);u=r*cos(a);h=c.x+n.x*r*sin(a);v=c.y+n.y*r*sin(a);
      A=.42+.85*smoothstep(.34,.5,abs(rg-.5));s=q;}
    else if(p<.90){float q=(p-.74)/.16,a=2.*PI*fract(i/29.07);
      if(q<.6){q/=.6;float r=.05*sin(PI*q);u=r*.8*cos(a);h=-.012+.10*q;v=.075+r*sin(a)+.02*q;A=.26+1.8*bump(q-.55,.09)*bump(abs(cos(a))-1.,.12);}
      else{q=(q-.6)/.4;float r=.016+.008*bump(q-1.,.15);u=r*cos(a);h=.07+.12*q;v=.093+.012*q+r*sin(a);A=.24;}s=.1;}
    else if(p<.94){float q=(p-.90)/.04,k=float(id%5)-2.;u=.004*sin(i);h=.012+.018*k*q;v=.035-.05*q;A=.3;s=0.;}
    else{float q=(p-.94)/.06,a=2.*fract(i/21.03)-1.;h=-.03-.085*q*(1.-.35*a*a);v=.47+.085*a*(1.+.3*q);u=.022*q*sin(16.*t-5.*a);A=.8*(.5+.5*abs(cos(17.*a)));s=.6;}
    c1=vec3(1.,.70,.04);c2=vec3(1.,.18,.30);mixc=s;
  }else if(kind==6){ // Whale
    float wy=1.2*t;
    if(p<.70){s=p/.70;float a=2.*PI*fract(i/173.07);float r=.105*P0(sin(PI*P0(min(s*.985+.006,1.),.56)),.85)+.006;
      u=r*cos(a)*(1.-.25*smoothstep(.75,1.,s));h=r*sin(a)*(1.-.28*bump(s,.16))-.012*bump(s-.15,.15);v=s*.95;
      float bl=smoothstep(.0,-.35,sin(a)),gr=bl*smoothstep(.55,.42,s);
      A=.34+.18*sin(a)+gr*.75*smoothstep(.1,.8,sin(a*34.))+.10*bl;
      A+=.7*bump(sin(a)+.18+.25*s,.03)*smoothstep(.27,.2,s)+4.*bump(length(vec2((s-.225)*3.,sin(a)+.22)),.045);
      A+=.9*step(.94,hash(floor(i/173.07)*7.+floor(a*9.)))*bump(s-.05,.07);}
    else if(p<.82){float q=(p-.70)/.12,a=2.*fract(i/71.03)-1.,b=abs(a);u=.19*a;v=.925+.07*P0(b,1.5)+(.085*(1.-b*b)+.012)*q-.018*bump(b,.1)*q;h=.018*b*sin(wy-5.6);s=1.;A=.55+.4*smoothstep(.9,1.,q);}
    else if(p<.97){float e=id%2==0?1.:-1.,q=(p-.82)/.15,w=2.*fract(i/2./23.03)-1.,fi=-.45+.35*sin(t*.8);float ch=.036*sqrt(max(1.-q*q*.95,0.));
      u=e*(.085+.27*q*cos(fi));h=-.045+.27*q*sin(fi);v=.27+.13*q*q+w*ch+.006*sin(q*30.)*step(w,-.7);s=.3;A=.5+.45*smoothstep(.8,1.,abs(w));}
    else{float q=(p-.97)/.03,w=fract(i/17.03);h=.055+.035*q;v=.66+.05*w*(1.-q)+.035*q;u=0.;s=.6;A=.6;}
    h+=.055*s*s*sin(wy-5.*s*.95+.0);c1=vec3(.08,.42,1.);c2=vec3(.10,.90,1.);mixc=s;
  }else if(kind==7){ // Shark
    float sw=0.;
    if(p<.68){s=p/.68;float a=2.*PI*fract(i/101.07),r=.088*P0(sin(PI*P0(min(s*.985+.004,1.),.6)),.95)+.005;
      u=r*cos(a)*.86;h=r*sin(a)*(1.-.2*bump(s,.12));v=s*.9;
      A=.30+.28*smoothstep(-.1,-.35,sin(a))+1.1*bump(fract((s-.20)*40.)-.5,.14)*step(.2,s)*step(s,.325)*smoothstep(.55,.8,abs(cos(a)))
        +4.*bump(length(vec2((s-.10)*2.,sin(a)-.18)),.04)+.9*bump(h+.035+.1*(s-.1),.006)*step(s,.13)*step(.06,s)+.35*bump(sin(a),.05);}
    else if(p<.76){float q=(p-.68)/.08,w=fract(i/29.03);h=.07+.135*q;v=.34+.15*w*(1.-q)+.12*q+.01*sin(w*PI);u=.004*sin(i);s=v;A=.6+.4*step(w,.06);}
    else if(p<.88){float e=id%2==0?1.:-1.,q=(p-.76)/.12,w=fract(i/2./23.03);u=e*(.055+.19*q);h=-.045-.075*q;v=.30+.11*w*(1.-q)+.13*q;s=v;A=.6+.4*step(w,.06);}
    else if(p<.98){float e=id%5<3?1.:-1.,q=(p-.88)/.10,w=fract(i/5./17.03);float H=e>0.?.20:.125;h=e*(.012+H*q);v=.885+(.055*w)*(1.-.75*q)+(e>0.?.15:.09)*P0(q,1.15);s=1.;A=.65;}
    else{float q=(p-.98)/.02,w=fract(i/13.03);h=.022+.035*q;v=.75+.035*w*(1.-q)+.03*q;s=v;A=.6;}
    u+=.075*s*s*sin(5.*s-3.*t);c1=vec3(.10,.55,1.);c2=vec3(.42,.20,1.);mixc=s;
  }else if(kind==8){ // Nautilus
    if(p<.74){float q=p/.74,R=.21*sqrt(mix(.0024,1.,q)),a=log(R/.21)/.17,b=2.*PI*fract(i/71.07),r=.48*R;float O=R+r*cos(b);
      h=.02-O*cos(a);v=.31+O*sin(a);u=r*sin(b)*1.05;
      A=.42+.75*smoothstep(.1,.5,sin(a*8.+2.2*cos(b)))*smoothstep(-.7,.3,-cos(a))*smoothstep(-.4,.4,cos(b))+.5*smoothstep(.985,1.,q);s=.25+.35*sin(a*8.);}
    else if(p<.95){float k=float(id%34),q=(p-.74)/.21,a=2.*PI*fract(k*.618),R=.075*sqrt(fract(k*.377+.1));
      u=R*cos(a)*(1.+1.2*q)+.03*q*sin(7.*q-2.*t+k);h=-.19+R*sin(a)*(1.+1.2*q)-.03*q+.03*q*cos(6.*q-2.2*t+k);v=.33+(.16+.17*hash(k))*q;A=.75*(1.-.5*q);s=1.;}
    else{float q=(p-.95)/.05,e=id%2==0?1.:-1.,a=2.*PI*fract(i*.618),r=.024*sqrt(q);u=e*.085;h=-.13+r*sin(a);v=.36+r*cos(a);A=.8+1.4*step(.8,q)+1.6*step(q,.1);s=.9;}
    c1=vec3(1.,.66,.12);c2=vec3(1.,.14,.06);mixc=s;
  }else if(kind==9){ // Ribbon eel
    if(p<.7){s=p/.7;float a=2.*PI*fract(i/37.07),r=.017*P0(sin(PI*P0(min(s*.98+.01,1.),.35)),.6)+.003;u=r*cos(a);h=r*sin(a)*1.25;v=s;A=.55+.45*smoothstep(.2,.7,sin(s*95.))+3.*bump(length(vec2((s-.022)*8.,sin(a)-.4)),.09);}
    else{float q=fract(i/13.07);s=.05+.95*(p-.7)/.3;h=.018+.052*q*sin(PI*P0(s,.6))*(1.+.2*sin(30.*s-6.*t));u=.02*q*sin(24.*s-6.*t);v=s+.02*q;A=.6+.6*smoothstep(.85,1.,q);}
    u+=(.015+.085*s)*sin(12.*s-4.*t);c1=vec3(.05,.35,1.);c2=vec3(.80,1.,.05);mixc=.5+.5*sin(PI*s*2.-.5);
  }else if(kind==10){ // Angelfish
    float st=0.;
    if(p<.60){s=p/.60;float a=2.*PI*fract(i/83.07),r=.25*P0(sin(PI*P0(s*.97+.015,.72)),.85)+.004;h=r*sin(a);u=.055*P0(sin(PI*(s*.97+.015)),.8)*cos(a);v=.04+.52*s;A=.55+4.*bump(length(vec2((s-.13)*3.,sin(a)-.22)),.09);st=v;}
    else if(p<.84){float e=id%2==0?1.:-1.,q=(p-.60)/.24,w=fract(i/2./31.03);h=e*(.17+.40*q*(1.-.12*w));v=.24+.26*w*(1.-q)+.42*P0(q,1.25);u=.03*q*sin(5.*q-3.*t);A=.5+.5*smoothstep(.90,1.,w)+.3*smoothstep(.1,0.,w);st=v;}
    else if(p<.94){float q=(p-.84)/.10,w=2.*fract(i/41.03)-1.;v=.555+.21*q;h=w*(.045+.11*q);A=.5+.4*abs(cos(w*20.));st=1.;}
    else{float e=id%2==0?1.:-1.,q=(p-.94)/.06;h=-.21-.40*q;v=.17+.34*q*q;u=e*(.02+.02*q)+.02*q*sin(4.*q-2.*t);A=.8;st=0.;}
    u+=.05*v*v*sin(5.*v-3.*t);mixc=smoothstep(-.25,.25,sin(st*23.-.6));c1=vec3(1.,.78,.05);c2=vec3(.05,.35,1.);
  }else if(kind==11){ // Lionfish
    float bd=0.;
    if(p<.42){s=p/.42;float a=2.*PI*fract(i/71.07),r=.088*P0(sin(PI*P0(s*.97+.015,.6)),.85)+.006;u=r*cos(a)*.8;h=r*sin(a)*1.15;v=.03+.60*s;A=.5+4.*bump(length(vec2((s-.12)*3.,sin(a)-.4)),.09);bd=s*46.;}
    else if(p<.62){float k=float(id%12),q=(p-.42)/.20,w=2.*PI*fract(i/12./7.07);v=.14+.033*k+.13*q+.006*cos(w);h=.085+.235*q*(1.-.03*abs(k-5.))+.0;u=.006*sin(w)+.015*q*sin(2.*t+k);A=.75;bd=q*22.;}
    else if(p<.90){float e=id%2==0?1.:-1.,k=float((id/2)%11),q=(p-.62)/.28,fi=-1.0+.19*k+.10*sin(1.4*t+k*.3),w=fract(i/22./5.03)-.5;float W=.085*q*step(q,.72);fi+=w*W*2.;u=e*(.06+.36*q*cos(fi));h=-.03+.36*q*sin(fi);v=.20+.20*q+.05*q*sin(1.4*t+k);A=.62;bd=q*24.;}
    else{float q=(p-.90)/.10,w=2.*fract(i/31.03)-1.;v=.62+.17*q;h=w*(.035+.10*q);A=.55;bd=q*20.;}
    u+=.03*v*v*sin(5.*v-2.*t);mixc=smoothstep(-.3,.3,sin(bd));c1=vec3(1.,.13,.06);c2=vec3(1.,.62,.10);
  }else if(kind==12){ // Dolphin
    if(p<.66){s=p/.66;float a=2.*PI*fract(i/97.07),r=.088*P0(sin(PI*P0(s*.97+.02,.60)),.85)+.006;u=r*cos(a)*.92;h=r*sin(a);v=.05+.86*s;mixc=smoothstep(.25,-.45,sin(a));A=.40+.35*mixc+4.5*bump(length(vec2((s-.115)*2.4,sin(a)-.12)),.045);}
    else if(p<.72){float q=(p-.66)/.06,a=2.*PI*fract(i/29.07),r=.017+.022*q;u=r*cos(a);h=-.018+r*sin(a)*.75;v=-.055+.13*q;mixc=.6;A=.55;}
    else if(p<.79){float q=(p-.72)/.07,w=fract(i/27.03);h=.075+.115*q;v=.42+.15*w*(1.-q)+.15*P0(q,1.4);u=.004*sin(i);A=.6+.4*step(w,.06);}
    else if(p<.89){float e=id%2==0?1.:-1.,q=(p-.79)/.10,w=fract(i/2./19.03);u=e*(.06+.15*q);h=-.045-.09*q;v=.25+.10*w*(1.-q)+.15*q;A=.6+.4*step(w,.06);mixc=.3;}
    else{float q=(p-.89)/.11,a=2.*fract(i/43.03)-1.,b=abs(a);u=.17*a;v=.885+.085*P0(b,1.4)+(.085*(1.-b*b)+.010)*q-.025*bump(b,.12)*q;A=.62;mixc=.2;}
    h+=.085*v*v*sin(4.6*v-4.*t);s=v;c1=vec3(.04,.45,1.);c2=vec3(.10,1.,.90);
  }else{ // Pufferfish: puffs up when scared
    float inf=1.+.10*sin(.8*t)+.55*puff,R=.15*inf;
    if(p<.55){float q=p/.55,ph=acos(1.-2.*q),a=2.39996*i;vec3 d=vec3(sin(ph)*cos(a),sin(ph)*sin(a),-cos(ph));u=R*d.x;h=R*d.y;v=.27+R*1.22*d.z;
      float sp_=sin(17.*d.x+2.*sin(9.*d.z))*sin(15.*d.z+3.)*sin(13.*d.y+1.);mixc=max(smoothstep(.25,.45,sp_),smoothstep(.1,-.5,d.y)*.35);A=.26+.5*smoothstep(.25,.45,sp_)+4.*bump(length(vec2(d.z+.62,d.y-.33)),.10)*step(.4,abs(d.x));}
    else if(p<.82){int k=id%130;float K=float(k)+.5,q=(p-.55)/.27,ph=acos(1.-2.*K/130.),a=2.39996*K;vec3 d=vec3(sin(ph)*cos(a),sin(ph)*sin(a),-cos(ph));float rr=R+(.045+.10*(inf-.9))*q;u=rr*d.x;h=rr*d.y;v=.27+rr*1.18*d.z;A=.75+.5*q;mixc=1.;}
    else if(p<.90){float q=(p-.82)/.08,w=2.*fract(i/23.03)-1.;v=.27+R*1.2+.13*q;h=w*(.02+.055*q);u=.05*q*sin(6.*t-2.*q);A=.6;mixc=.8;}
    else{float e=id%2==0?1.:-1.,q=(p-.90)/.10,w=2.*fract(i/2./17.03)-1.;u=e*(R+.10*q);h=.01+w*(.02+.05*q);v=.28+.05*q+.035*q*sin(9.*t+w);A=.6;mixc=.6;}
    s=v;c1=vec3(1.,.86,.04);c2=vec3(1.,.26,.02);
  }
  // Body frame along the spine
  vec3 P,D;path(v,P,D);vec3 F=-D,B=normalize(cross(F,ref)+1e-5),U=cross(B,F);
  float cr=cos(roll),sr=sin(roll);vec3 B2=B*cr+U*sr,U2=U*cr-B*sr;
  vec3 w=P+(B2*u+U2*h)*L;
  // Light: its own pulse, a flash on contact and the net of light from the surface
  float x0=fract(t*.13)*2.4-.4,gln=bump((v-x0)*7.,1.);
  float lit=mix(1.,.72+1.1*caus(w.xz*.9),day*step(0.,h)*.8);
  vec3 col=spin(mix(c1,c2,smoothstep(.1,.95,mixc)),hue);
  A*=al*lit*(.85+.6*gln+1.3*fl);
  float sz=.0095;
  if(bt>=0.){ // Burst: starts at the finger, each point drifts and returns to its exact place
    float a1=hi(id,1),a2=hi(id,2),a3=hi(id,3),tb=max(0.,bt-length(w-hit)*.22);
    float back=smoothstep(0.,1.,(tb-1.9-1.7*a3)/1.7),k=(1.-exp(-3.4*tb))*(1.-back);
    float th=6.2832*a1,z=2.*a2-1.,rz=sqrt(max(0.,1.-z*z));vec3 dir=vec3(rz*cos(th),z,rz*sin(th));
    vec3 o=w-hit;dir=normalize(dir*1.1+o/(length(o)+.25)+1e-4);
    float an=k*(1.6+2.*a3);vec3 q=dir*(.22+1.2*a3*a3+.4*a1)*(.55+.42*L)*k;q.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xz;
    w+=q+k*vec3(.12*sin(3.*tb+i),.10*tb*(a2-.6),.12*cos(2.6*tb+i*1.7));
    A*=1.+2.6*exp(-5.*tb)*step(.001,tb);A=mix(A,A*.55*(.5+.9*P0(.5+.5*sin(T*(3.+5.*a1)+i),3.)),k);A*=1.+1.1*bump(back-.92,.14)*step(.01,back);
    col=mix(col,spin(col,1.4*(a1-.5)),k);sz*=1.+.5*k;
  }
  if(em>=0.){ // Being eaten: the points closest to the mouth go in first
    float dl=length(w-mouth),e=clamp((em-.22*hi(id,5)-.30*dl/L)/.55,0.,1.);e*=e;float k=e*(1.-e);
    w=mix(w,mouth,e)+k*.9*L*.35*vec3(cos(9.*e+i),sin(7.*e+i*2.),sin(9.*e+i));A*=(1.-smoothstep(.75,1.,e))*(1.+5.*k);
  }
  emit(w,col,A*ap,sz);
}`;

const SCHOOL = COMMON + `
uniform vec3 cs,cv,tone; uniform float R,seed,nl; uniform vec4 pred[${MAX_PRED}];
vec3 pos(float k,float t){
  vec3 F=normalize(cv+1e-5),B=normalize(cross(F,vec3(0,1,0))+1e-5),U=cross(B,F);
  float a=hash(k+seed)*6.283,r=sqrt(hash(k*2.3+seed)),l=hash(k*3.1+seed)*2.-1.,w=1.-.65*l*l;
  vec3 q=cs+F*(l*1.55*R+.10*sin(t*.5+k))+B*(r*cos(a)*w*.62*R+.16*sin(l*3.-t*.7))+U*(r*sin(a)*w*.40*R+.14*sin(l*2.4-t*.55+1.));
  for(int j=0;j<${MAX_PRED};j++){vec3 d=q-pred[j].xyz;float l=length(d)+1e-3;q+=d/l*pred[j].w*1.1*exp(-sq(l/(pred[j].w+.01)));}
  return q;
}
void main(){
  int k=gl_VertexID/48,m=gl_VertexID%48;float f=float(k);
  vec3 p=pos(f,T),D=normalize(cv+.10*vec3(sin(T*.6+f),.6*sin(T*.5+f*2.),cos(T*.55+f*3.))+1e-5),B=normalize(cross(D,vec3(0,1,0))+1e-5),U=cross(B,D);
  float L=(.30+.13*hash(f*5.3+seed))*smoothstep(0.,14.,nl-f),s,u=0.,h,A=.7;
  if(m<36){s=float(m%12)/11.;float r=.17*sin(PI*P0(s*.96+.02,.65));h=m<12?r:m<24?-r:r*.15;u=(m<24?0.:(m%2==0?1.:-1.)*r*.4);if(m==25||m==26)A=1.6;}
  else{float q=float((m-36)%6)/5.;s=.98+.26*q;h=(m<42?1.:-1.)*.15*q;}
  u+=.10*s*s*sin(6.*s-6.*T*(.8+.4*hash(f))+f);
  vec3 w=p+(-D*(s-.4)+B*u+U*h)*L;
  float gln=P0(abs(dot(B,normalize(vec3(.4,.75,.5)))),10.);
  vec3 col=tone;
  emit(w,col*(1.+.4*gln),A*(.75+2.*gln)*clear_(p),.011);
}`;

const FLOOR = COMMON + `
uniform int top; uniform float nx;
void main(){
  float i=float(gl_VertexID),x=mod(i,nx)/nx,z=floor(i/nx)/(nx*.72);
  if(top==0){vec2 p=vec2(x*2.-1.,z);p=vec2(p.x*(13.+17.*(1.-p.y)),mix(-27.,8.5,p.y))+vec2(hash(i)-.5,hash(i*1.3)-.5)*.10;
    float y=ground(p),e=.05,sl=(ground(p+vec2(e,0))-y)/e;
    float A=.30+.35*sl+(.35+day*2.4)*caus(p*.75)+.12*hash(i*3.);emit(vec3(p.x,y,p.y),vec3(.12,.62,.85),max(A,.05)*.95*clear_(vec3(p.x,y,p.y)),.014);}
  else{vec2 p=vec2((x*2.-1.)*26.,mix(-27.,9.,z));float a=sin(p.x*.9+T*.9)+sin(p.y*1.1-T*.7+p.x*.4)+.6*sin(p.x*2.3-p.y*1.7+T*1.3);
    emit(vec3(p.x,8.7+.15*a,p.y),vec3(.15,.75,1.),(.05+.5*day*P0(max(0.,a*.4),3.)),.013);}
}`;

const FLORA = COMMON + `
uniform int type; uniform float N;
void main(){
  float i=float(gl_VertexID),p=i/N,k=float(gl_InstanceID)+float(type)*31.,a0=hash(k*1.9)*6.283;int id=gl_VertexID;
  vec3 w,col;float A,sz=.0105;vec2 b;
  if(type==0){ // Giant kelp
    float sd=gl_InstanceID%2==0?1.:-1.;b=vec2(sd*(6.+9.5*hash(k)),-16.+17.5*hash(k*2.7));if(gl_InstanceID%5==0)b=vec2(-12.+24.*hash(k),-18.+5.*hash(k*3.));
    float H=4.2+6.6*hash(k*4.1),s=p;float n=32.;vec3 c=vec3(0,s*H,0);
    float sw=.55*s*s;c.x+=sw*sin(T*.55+s*2.6+a0);c.z+=.7*sw*cos(T*.43+s*2.1+a0);
    if(id%6!=0){float l=floor(s*n),q=fract(s*n),sg=mod(l,2.)*2.-1.,an=a0+l*2.4;s=l/n;c=vec3(0,s*H,0);sw=.55*s*s;c.x+=sw*sin(T*.55+s*2.6+a0);c.z+=.7*sw*cos(T*.43+s*2.1+a0);
      float W=(fract(i*.618)-.5)*.17*sin(PI*P0(q,.7));vec3 d=vec3(cos(an),.35-.7*q+.18*sin(T*.9+l),sin(an));c+=d*q*(.75-.3*s)+vec3(-sin(an),.3,cos(an))*W;A=.30+.5*step(.40,abs(fract(i*.618)-.5));}
    else A=.7;
    w=vec3(b.x,ground(b),b.y)+c;col=mix(vec3(.02,.60,.28),vec3(.55,1.,.10),p);A*=1.7+1.4*day*caus(w.xz);
  }else{
    b=vec2(-11.5+23.*hash(k*1.3+.5),-13.+16.5*hash(k*2.9+.7));float g=ground(b),S=.75+.8*hash(k*5.7);vec3 c;
    if(type==1){float r=sqrt(p),an=(fract(i*.61803)*2.-1.)*1.25,K=r<.33?5.:r<.62?11.:23.;float ln=P0(1.-abs(sin(an*K+.6*sin(r*9.))),2.5);
      c=vec3(sin(an)*r,cos(an)*r*1.15,.10*sin(r*3.+T*.6+a0)*r);A=.08+1.1*ln+.3*step(.985,r);col=mix(vec3(.85,.04,.50),vec3(1.,.25,.40),r);}
    else if(type==2){float ph=acos(1.-p*1.05),an=6.283*fract(i*.61803);vec3 d=vec3(sin(ph)*cos(an),cos(ph),sin(ph)*sin(an));
      float m=sin(9.*d.x+4.*sin(5.*d.z+a0))+sin(8.*d.z+4.*sin(6.*d.y+a0));c=d*(.55+.03*m);A=.12+.9*bump(m,.28);col=vec3(1.,.55,.06);}
    else if(type==3){float t=float(id%46),q=P0(p,.8),an=t*2.39996,R=.34*sqrt((t+.5)/46.),ln=.62+.25*hash(t+k);float ww=6.283*fract(i/46./9.);
      c=vec3(R*cos(an),0,R*sin(an))*(1.+.9*q)+vec3(0,ln*q,0)+.20*q*q*vec3(sin(T*1.1+t*.35+a0),0,cos(T*.9+t*.3+a0))+vec3(cos(ww),0,sin(ww))*(.018+.018*smoothstep(.9,1.,q));
      A=.38+1.7*smoothstep(.93,1.,q);col=mix(vec3(.02,.80,.62),vec3(1.,.15,.70),smoothstep(.7,1.,q));}
    else if(type==4){float t=float(id%7),an=t*2.39996,H=.55+.8*hash(t+k*3.),q=p,ww=6.283*fract(i/7./31.03),r=.075+.05*q;
      vec2 o=ex(an)*.17*sqrt(t);c=vec3(o.x*(1.+.6*q)+r*cos(ww),H*q,o.y*(1.+.6*q)+r*sin(ww));A=.26+.3*abs(cos(5.*ww))+1.8*smoothstep(.96,1.,q);col=mix(vec3(.38,.12,1.),vec3(.15,.70,1.),q);}
    else{float an=6.283*fract(i*.61803),r=sqrt(p)*.34*(.42+.58*P0(.5+.5*cos(5.*an),1.6));c=vec3(r*cos(an+a0),.05+.05*(1.-p),r*sin(an+a0));A=.45+.6*P0(.5+.5*cos(5.*an),12.);col=vec3(1.,.24,.05);S=1.;}
    float cy=cos(a0*.25-.8),sy=sin(a0*.25-.8);if(type==1)c.xz=mat2(cy,sy,-sy,cy)*c.xz;
    w=vec3(b.x,g-.03,b.y)+c*S;A*=1.9+1.5*day*caus(w.xz);
  }
  emit(w,col,A*clear_(w),sz);
}`;

const DUST = COMMON + `
uniform int mode; uniform vec4 fd[${MAX_FOOD}]; uniform vec4 hd[14]; uniform int hn;
void main(){
  float i=float(gl_VertexID)+1.;
  if(mode==0){ // Marine snow that lights up as creatures pass
    vec3 q=vec3(hash(i),hash(i*1.71),hash(i*2.31));q=fract(q+vec3(.004*sin(T*.2+i),-.006*T*(.5+q.x),.002*T));
    vec3 w=vec3(-16.,-4.4,-20.)+q*vec3(32.,13.2,30.)+.12*vec3(sin(T*.5+i),cos(T*.4+i*2.),sin(T*.3+i*3.));
    float g=0.;for(int k=0;k<hn;k++){vec3 d=w-hd[k].xyz;float l=length(d)+1e-3,e=exp(-sq(l/(hd[k].w*.45)));w+=d/l*e*.25;g+=e;}
    vec3 d=w-wv.xyz;g+=wa*3.*exp(-sq((length(d)-wv.w)/.6));
    emit(w,mix(vec3(.15,.60,1.),vec3(.10,1.,.80),min(g,1.)),(.16+.25*sq(hash(i*5.)))*(.6+.4*sin(T*(.4+hash(i))+i))+min(g,1.8)*.9,.011+.006*hash(i*7.));
  }else if(mode==1){ // Bubbles
    float c=floor(hash(i)*3.),q=fract(hash(i*1.9)+T*(.055+.03*hash(i*2.7)));vec2 b=vec2(-8.5+8.*c+.9*sin(c*7.),-9.+3.2*mod(c*3.,4.));
    float g=ground(b),r=.015+.05*sq(hash(i*3.3))*(.5+q);vec3 w=vec3(b.x,mix(g,8.6,q),b.y)+vec3(sin(q*22.+i),0,cos(q*19.+i*2.))*(.05+.22*q);
    float a=6.283*fract(i*37.7);emit(w,vec3(.20,.80,1.),.9*smoothstep(1.,.96,q),r*.55);
  }else{ // Food
    int f=gl_VertexID/90;vec4 F=fd[f];vec3 d=vec3(hash(i)-.5,hash(i*1.7)-.5,hash(i*2.9)-.5);
    emit(F.xyz+d*.55*(1.+.4*sin(T+i))+.05*vec3(sin(T*2.+i),0,cos(T*1.7+i)),vec3(1.,.62,.10),F.w*(.8+.6*sin(T*5.+i*3.)),.02);
  }
}`;

const DOT = `#version 300 es
precision highp float; in vec3 C; in float soft; out vec4 o;
void main(){float d=length(gl_PointCoord-.5)*2.;float a=mix(1.-smoothstep(.5,1.,d),(1.-smoothstep(.75,1.,d))*(.55+.5*d*d)*.8,soft);o=vec4(C*a,1.);}`;

const QUAD = `#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?2:0,gl_VertexID==2?2:0);gl_Position=vec4(q*2.-1.,0,1);}`;
const CLEAN = `
vec3 ok(vec3 c){if(any(isnan(c))||any(isinf(c)))return vec3(0);return clamp(c,0.,60.);}
`;
const BLUR = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D a;uniform vec2 d;uniform float mode;out vec4 o;`+CLEAN+`vec3 g(vec2 p){return ok(texture(a,p).rgb);}
void main(){vec3 s;if(mode<.5)s=.25*(g(q+d)+g(q-d)+g(q+vec2(d.x,-d.y))+g(q+vec2(-d.x,d.y)));
else{s=g(q)*.16;for(int i=1;i<=7;i++){float f=float(i),w=.16*exp(-f*f/16.);s+=w*(g(q+d*f)+g(q-d*f));}}o=vec4(ok(s),1);}`;
const COMP = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D a,b,e;uniform vec2 pj;uniform vec3 cR,cU,cF,cam;uniform float T,day,expo;out vec4 o;`+CLEAN+`
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*4373.5),fract(sin((i+1.)*91.7)*4373.5),f);}
void main(){
  vec2 s=q*2.-1.;vec3 r=normalize(cF+cR*s.x/pj.x+cU*s.y/pj.y);
  // Water: brighter towards the surface, with shafts of light coming down
  float up=smoothstep(-.7,.9,r.y);vec3 bg=mix(vec3(.0008,.004,.010),vec3(.006,.050,.075),up*up)*(.35+.65*day);
  vec3 src=vec3(-4.,21.,-11.)-cam;vec3 sd=normalize(src);vec2 pr=vec2(dot(r,normalize(cross(sd,vec3(0,0,1)))),dot(r,normalize(cross(sd,vec3(1,0,0)))));
  float an=atan(pr.x,abs(pr.y)<1e-4?1e-4:pr.y)*9.,ra=n1(an*1.3+T*.12)*n1(an*2.9-T*.17+7.)*1.6+.35*n1(an*7.+T*.3);
  bg+=vec3(.028,.085,.105)*ra*ra*smoothstep(-.55,.75,r.y)*day;
  vec3 c=ok(texture(a,q).rgb)+ok(texture(b,q).rgb)*.62+ok(texture(e,q).rgb)*.85;
  // Compresses brightness without washing out colour: very bright things keep their hue
  c=(c+bg)*expo;float m=max(max(c.r,c.g),max(c.b,1e-4));c*=(1.-exp(-m*1.5))/m;c=mix(c,vec3(1),.16*smoothstep(1.6,7.,m));
  vec2 v=q-.5;c*=1.-.75*dot(v,v);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23))+T)*43758.5)-.5)/190.;o=vec4(c,1);}`;
