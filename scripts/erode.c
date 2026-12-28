#include <math.h>
#include <stdlib.h>
// Rivers cut an uplifted land (stream power law, solved downstream to upstream).
void erode(double*h,const double*up,int W,int H,int steps,double dt,double K,double diff){int n=W*H;int*rec=malloc(4*n),*nd=malloc(4*(n+1)),*don=malloc(4*n),*st=malloc(4*n),*pos=malloc(4*n);double*A=malloc(8*n),*len=malloc(8*n),*t=malloc(8*n);
 for(int s=0;s<steps;s++){for(int i=0;i<=n;i++)nd[i]=0;
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;rec[i]=i;len[i]=1;double b=0;if(up[i]>0)for(int dy=-1;dy<2;dy++)for(int dx=-1;dx<2;dx++){if(!dx&&!dy)continue;int X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;double l=(dx&&dy)?1.41421:1,g=(h[i]-h[Y*W+X])/l;if(g>b){b=g;rec[i]=Y*W+X;len[i]=l;}}nd[rec[i]+1]+=rec[i]!=i;}
  for(int i=0;i<n;i++)nd[i+1]+=nd[i];for(int i=0;i<n;i++)pos[i]=nd[i];for(int i=0;i<n;i++)if(rec[i]!=i)don[pos[rec[i]]++]=i;
  int q=0;for(int i=0;i<n;i++)if(rec[i]==i)st[q++]=i;for(int a=0;a<q;a++)for(int k=nd[st[a]];k<nd[st[a]+1];k++)st[q++]=don[k];
  for(int i=0;i<n;i++)A[i]=1;for(int a=q-1;a>=0;a--){int i=st[a];if(rec[i]!=i)A[rec[i]]+=A[i];}
  for(int i=0;i<n;i++)h[i]+=up[i]*dt;for(int a=0;a<q;a++){int i=st[a],r=rec[i];if(r!=i){double f=K*dt*pow(A[i],.46)/len[i];h[i]=(h[i]+f*h[r])/(1+f);}}
  if(diff>0){for(int i=0;i<n;i++)t[i]=h[i];for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;if(up[i]>0)h[i]+=diff*dt*(t[i-1]+t[i+1]+t[i-W]+t[i+W]-4*t[i]);}}
 }free(rec);free(nd);free(don);free(st);free(pos);free(A);free(len);free(t);}
