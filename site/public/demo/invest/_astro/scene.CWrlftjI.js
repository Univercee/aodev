import{V as p,n as ni,o as Ri,T as Li,f as Ge,F as le,c as O,p as De,U as ce,m as z,q as Fe,I as Oi,r as gt,s as re,t as Ni,u as wt,v as oi,M as Z,w as ve,x as Ii,y as ai,C as q,S as Ue,a as Re,B as yt,z as Gi,D as kt,g as Vt,A as St,h as ki,l as _t,E as ke,i as Vi,j as Hi,H as Q,J as Wi,b as ri,O as ji,K as Le,N as Oe,X as Qi,Y as qi,Z as Ki,_ as Xi,$ as $i,a0 as Yi,a1 as Ji,a2 as Zi,a3 as li,a4 as es,a5 as ts,a6 as is,W as ss,a7 as ns,e as at,P as os,a8 as as,a9 as rt,aa as lt,ab as rs,G as Ht,ac as ls,ad as Wt,ae as jt,af as cs,ag as Qt,ah as us}from"./base.CqByfBFz.js";import{G as fs,M as ds,p as hs}from"./portal.DSvPGxto.js";import{B as qt,m as ps,s as j}from"./Base.astro_astro_type_script_index_0_lang.CVMY08gD.js";const Ne=0,ms=1,vs=new p,Kt=new ni,ct=new Ri,Xt=new p,Ce=new Li;class gs{constructor(){this.tolerance=-1,this.faces=[],this.newFaces=[],this.assigned=new $t,this.unassigned=new $t,this.vertices=[]}setFromPoints(e){if(e.length>=4){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.vertices.push(new xs(e[t]));this._compute()}return this}setFromObject(e){const t=[];return e.updateMatrixWorld(!0),e.traverse(function(i){const n=i.geometry;if(n!==void 0){const s=n.attributes.position;if(s!==void 0)for(let a=0,l=s.count;a<l;a++){const o=new p;o.fromBufferAttribute(s,a).applyMatrix4(i.matrixWorld),t.push(o)}}}),this.setFromPoints(t)}containsPoint(e){const t=this.faces;for(let i=0,n=t.length;i<n;i++)if(t[i].distanceToPoint(e)>this.tolerance)return!1;return!0}intersectRay(e,t){const i=this.faces;let n=-1/0,s=1/0;for(let a=0,l=i.length;a<l;a++){const o=i[a],u=o.distanceToPoint(e.origin),d=o.normal.dot(e.direction);if(u>0&&d>=0)return null;const m=d!==0?-u/d:0;if(!(m<=0)&&(d>0?s=Math.min(m,s):n=Math.max(m,n),n>s))return null}return n!==-1/0?e.at(n,t):e.at(s,t),t}intersectsRay(e){return this.intersectRay(e,vs)!==null}makeEmpty(){return this.faces=[],this.vertices=[],this}_addVertexToFace(e,t){return e.face=t,t.outside===null?this.assigned.append(e):this.assigned.insertBefore(t.outside,e),t.outside=e,this}_removeVertexFromFace(e,t){return e===t.outside&&(e.next!==null&&e.next.face===t?t.outside=e.next:t.outside=null),this.assigned.remove(e),this}_removeAllVerticesFromFace(e){if(e.outside!==null){const t=e.outside;let i=e.outside;for(;i.next!==null&&i.next.face===e;)i=i.next;return this.assigned.removeSubList(t,i),t.prev=i.next=null,e.outside=null,t}}_deleteFaceVertices(e,t){const i=this._removeAllVerticesFromFace(e);if(i!==void 0)if(t===void 0)this.unassigned.appendChain(i);else{let n=i;do{const s=n.next;t.distanceToPoint(n.point)>this.tolerance?this._addVertexToFace(n,t):this.unassigned.append(n),n=s}while(n!==null)}return this}_resolveUnassignedPoints(e){if(this.unassigned.isEmpty()===!1){let t=this.unassigned.first();do{const i=t.next;let n=this.tolerance,s=null;for(let a=0;a<e.length;a++){const l=e[a];if(l.mark===Ne){const o=l.distanceToPoint(t.point);if(o>n&&(n=o,s=l),n>1e3*this.tolerance)break}}s!==null&&this._addVertexToFace(t,s),t=i}while(t!==null)}return this}_computeExtremes(){const e=new p,t=new p,i=[],n=[];for(let s=0;s<3;s++)i[s]=n[s]=this.vertices[0];e.copy(this.vertices[0].point),t.copy(this.vertices[0].point);for(let s=0,a=this.vertices.length;s<a;s++){const l=this.vertices[s],o=l.point;for(let u=0;u<3;u++)o.getComponent(u)<e.getComponent(u)&&(e.setComponent(u,o.getComponent(u)),i[u]=l);for(let u=0;u<3;u++)o.getComponent(u)>t.getComponent(u)&&(t.setComponent(u,o.getComponent(u)),n[u]=l)}return this.tolerance=3*Number.EPSILON*(Math.max(Math.abs(e.x),Math.abs(t.x))+Math.max(Math.abs(e.y),Math.abs(t.y))+Math.max(Math.abs(e.z),Math.abs(t.z))),{min:i,max:n}}_computeInitialHull(){const e=this.vertices,t=this._computeExtremes(),i=t.min,n=t.max;let s=0,a=0;for(let f=0;f<3;f++){const _=n[f].point.getComponent(f)-i[f].point.getComponent(f);_>s&&(s=_,a=f)}const l=i[a],o=n[a];let u,d;s=0,Kt.set(l.point,o.point);for(let f=0,_=this.vertices.length;f<_;f++){const S=e[f];if(S!==l&&S!==o){Kt.closestPointToPoint(S.point,!0,Xt);const E=Xt.distanceToSquared(S.point);E>s&&(s=E,u=S)}}s=-1,ct.setFromCoplanarPoints(l.point,o.point,u.point);for(let f=0,_=this.vertices.length;f<_;f++){const S=e[f];if(S!==l&&S!==o&&S!==u){const E=Math.abs(ct.distanceToPoint(S.point));E>s&&(s=E,d=S)}}const m=[];if(ct.distanceToPoint(d.point)<0){m.push(L.create(l,o,u),L.create(d,o,l),L.create(d,u,o),L.create(d,l,u));for(let f=0;f<3;f++){const _=(f+1)%3;m[f+1].getEdge(2).setTwin(m[0].getEdge(_)),m[f+1].getEdge(1).setTwin(m[_+1].getEdge(0))}}else{m.push(L.create(l,u,o),L.create(d,l,o),L.create(d,o,u),L.create(d,u,l));for(let f=0;f<3;f++){const _=(f+1)%3;m[f+1].getEdge(2).setTwin(m[0].getEdge((3-f)%3)),m[f+1].getEdge(0).setTwin(m[_+1].getEdge(1))}}for(let f=0;f<4;f++)this.faces.push(m[f]);for(let f=0,_=e.length;f<_;f++){const S=e[f];if(S!==l&&S!==o&&S!==u&&S!==d){s=this.tolerance;let E=null;for(let N=0;N<4;N++){const te=this.faces[N].distanceToPoint(S.point);te>s&&(s=te,E=this.faces[N])}E!==null&&this._addVertexToFace(S,E)}}return this}_reindexFaces(){const e=[];for(let t=0;t<this.faces.length;t++){const i=this.faces[t];i.mark===Ne&&e.push(i)}return this.faces=e,this}_nextVertexToAdd(){if(this.assigned.isEmpty()===!1){let e,t=0;const i=this.assigned.first().face;let n=i.outside;do{const s=i.distanceToPoint(n.point);s>t&&(t=s,e=n),n=n.next}while(n!==null&&n.face===i);return e}}_computeHorizon(e,t,i,n){this._deleteFaceVertices(i),i.mark=ms;let s;t===null?s=t=i.getEdge(0):s=t.next;do{const a=s.twin,l=a.face;l.mark===Ne&&(l.distanceToPoint(e)>this.tolerance?this._computeHorizon(e,a,l,n):n.push(s)),s=s.next}while(s!==t);return this}_addAdjoiningFace(e,t){const i=L.create(e,t.tail(),t.head());return this.faces.push(i),i.getEdge(-1).setTwin(t.twin),i.getEdge(0)}_addNewFaces(e,t){this.newFaces=[];let i=null,n=null;for(let s=0;s<t.length;s++){const a=t[s],l=this._addAdjoiningFace(e,a);i===null?i=l:l.next.setTwin(n),this.newFaces.push(l.face),n=l}return i.next.setTwin(n),this}_addVertexToHull(e){const t=[];return this.unassigned.clear(),this._removeVertexFromFace(e,e.face),this._computeHorizon(e.point,null,e.face,t),this._addNewFaces(e,t),this._resolveUnassignedPoints(this.newFaces),this}_cleanup(){return this.assigned.clear(),this.unassigned.clear(),this.newFaces=[],this}_compute(){let e;for(this._computeInitialHull();(e=this._nextVertexToAdd())!==void 0;)this._addVertexToHull(e);return this._reindexFaces(),this._cleanup(),this}}class L{constructor(){this.normal=new p,this.midpoint=new p,this.area=0,this.constant=0,this.outside=null,this.mark=Ne,this.edge=null}static create(e,t,i){const n=new L,s=new ut(e,n),a=new ut(t,n),l=new ut(i,n);return s.next=l.prev=a,a.next=s.prev=l,l.next=a.prev=s,n.edge=s,n.compute()}getEdge(e){let t=this.edge;for(;e>0;)t=t.next,e--;for(;e<0;)t=t.prev,e++;return t}compute(){const e=this.edge.tail(),t=this.edge.head(),i=this.edge.next.head();return Ce.set(e.point,t.point,i.point),Ce.getNormal(this.normal),Ce.getMidpoint(this.midpoint),this.area=Ce.getArea(),this.constant=this.normal.dot(this.midpoint),this}distanceToPoint(e){return this.normal.dot(e)-this.constant}}class ut{constructor(e,t){this.vertex=e,this.prev=null,this.next=null,this.twin=null,this.face=t}head(){return this.vertex}tail(){return this.prev?this.prev.vertex:null}length(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceTo(e.point):-1}lengthSquared(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceToSquared(e.point):-1}setTwin(e){return this.twin=e,e.twin=this,this}}class xs{constructor(e){this.point=e,this.prev=null,this.next=null,this.face=null}}class $t{constructor(){this.head=null,this.tail=null}first(){return this.head}last(){return this.tail}clear(){return this.head=this.tail=null,this}insertBefore(e,t){return t.prev=e.prev,t.next=e,t.prev===null?this.head=t:t.prev.next=t,e.prev=t,this}insertAfter(e,t){return t.prev=e,t.next=e.next,t.next===null?this.tail=t:t.next.prev=t,e.next=t,this}append(e){return this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail,e.next=null,this.tail=e,this}appendChain(e){for(this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail;e.next!==null;)e=e.next;return this.tail=e,this}remove(e){return e.prev===null?this.head=e.next:e.prev.next=e.next,e.next===null?this.tail=e.prev:e.next.prev=e.prev,this}removeSubList(e,t){return e.prev===null?this.head=t.next:e.prev.next=t.next,t.next===null?this.tail=e.prev:t.next.prev=e.prev,this}isEmpty(){return this.head===null}}class ws extends Ge{constructor(e=[]){super();const t=[],i=[],s=new gs().setFromPoints(e).faces;for(let a=0;a<s.length;a++){const l=s[a];let o=l.edge;do{const u=o.head().point;t.push(u.x,u.y,u.z),i.push(l.normal.x,l.normal.y,l.normal.z),o=o.next}while(o!==l.edge)}this.setAttribute("position",new le(t,3)),this.setAttribute("normal",new le(i,3))}}Fe.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new z(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};De.line={uniforms:ce.merge([Fe.common,Fe.fog,Fe.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class ci extends O{constructor(e){super({type:"LineMaterial",uniforms:ce.clone(De.line.uniforms),vertexShader:De.line.vertexShader,fragmentShader:De.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}const Yt=new wt,Pe=new p;class ui extends Oi{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],t=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new le(e,3)),this.setAttribute("uv",new le(t,2))}applyMatrix4(e){const t=this.attributes.instanceStart,i=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),i.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const i=new gt(t,6,1);return this.setAttribute("instanceStart",new re(i,3,0)),this.setAttribute("instanceEnd",new re(i,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const i=new gt(t,6,1);return this.setAttribute("instanceColorStart",new re(i,3,0)),this.setAttribute("instanceColorEnd",new re(i,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Ni(e.geometry)),this}fromLineSegments(e){const t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wt);const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Yt.setFromBufferAttribute(t),this.boundingBox.union(Yt))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new oi),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){const i=this.boundingSphere.center;this.boundingBox.getCenter(i);let n=0;for(let s=0,a=e.count;s<a;s++)Pe.fromBufferAttribute(e,s),n=Math.max(n,i.distanceToSquared(Pe)),Pe.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(Pe));this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}}const ft=new ve,Jt=new p,Zt=new p,b=new ve,M=new ve,k=new ve,dt=new p,ht=new Ii,T=new ni,ei=new p,Ee=new wt,Ae=new oi,V=new ve;let H,ee;function ti(r,e,t){return V.set(0,0,-e,1).applyMatrix4(r.projectionMatrix),V.multiplyScalar(1/V.w),V.x=ee/t.width,V.y=ee/t.height,V.applyMatrix4(r.projectionMatrixInverse),V.multiplyScalar(1/V.w),Math.abs(Math.max(V.x,V.y))}function ys(r,e){const t=r.matrixWorld,i=r.geometry,n=i.attributes.instanceStart,s=i.attributes.instanceEnd,a=Math.min(i.instanceCount,n.count);for(let l=0,o=a;l<o;l++){T.start.fromBufferAttribute(n,l),T.end.fromBufferAttribute(s,l),T.applyMatrix4(t);const u=new p,d=new p;H.distanceSqToSegment(T.start,T.end,d,u),d.distanceTo(u)<ee*.5&&e.push({point:d,pointOnLine:u,distance:H.origin.distanceTo(d),object:r,face:null,faceIndex:l,uv:null,uv1:null})}}function Ss(r,e,t){const i=e.projectionMatrix,s=r.material.resolution,a=r.matrixWorld,l=r.geometry,o=l.attributes.instanceStart,u=l.attributes.instanceEnd,d=Math.min(l.instanceCount,o.count),m=-e.near;H.at(1,k),k.w=1,k.applyMatrix4(e.matrixWorldInverse),k.applyMatrix4(i),k.multiplyScalar(1/k.w),k.x*=s.x/2,k.y*=s.y/2,k.z=0,dt.copy(k),ht.multiplyMatrices(e.matrixWorldInverse,a);for(let f=0,_=d;f<_;f++){if(b.fromBufferAttribute(o,f),M.fromBufferAttribute(u,f),b.w=1,M.w=1,b.applyMatrix4(ht),M.applyMatrix4(ht),b.z>m&&M.z>m)continue;if(b.z>m){const D=b.z-M.z,w=(b.z-m)/D;b.lerp(M,w)}else if(M.z>m){const D=M.z-b.z,w=(M.z-m)/D;M.lerp(b,w)}b.applyMatrix4(i),M.applyMatrix4(i),b.multiplyScalar(1/b.w),M.multiplyScalar(1/M.w),b.x*=s.x/2,b.y*=s.y/2,M.x*=s.x/2,M.y*=s.y/2,T.start.copy(b),T.start.z=0,T.end.copy(M),T.end.z=0;const E=T.closestPointToPointParameter(dt,!0);T.at(E,ei);const N=ai.lerp(b.z,M.z,E),te=N>=-1&&N<=1,Ve=dt.distanceTo(ei)<ee*.5;if(te&&Ve){T.start.fromBufferAttribute(o,f),T.end.fromBufferAttribute(u,f),T.start.applyMatrix4(a),T.end.applyMatrix4(a);const D=new p,w=new p;H.distanceSqToSegment(T.start,T.end,w,D),t.push({point:w,pointOnLine:D,distance:H.origin.distanceTo(w),object:r,face:null,faceIndex:f,uv:null,uv1:null})}}}class _s extends Z{constructor(e=new ui,t=new ci({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,t=e.attributes.instanceStart,i=e.attributes.instanceEnd,n=new Float32Array(2*t.count);for(let a=0,l=0,o=t.count;a<o;a++,l+=2)Jt.fromBufferAttribute(t,a),Zt.fromBufferAttribute(i,a),n[l]=l===0?0:n[l-1],n[l+1]=n[l]+Jt.distanceTo(Zt);const s=new gt(n,2,1);return e.setAttribute("instanceDistanceStart",new re(s,1,0)),e.setAttribute("instanceDistanceEnd",new re(s,1,1)),this}raycast(e,t){const i=this.material.worldUnits,n=e.camera;n===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const s=e.params.Line2!==void 0&&e.params.Line2.threshold||0;H=e.ray;const a=this.matrixWorld,l=this.geometry,o=this.material;ee=o.linewidth+s,l.boundingSphere===null&&l.computeBoundingSphere(),Ae.copy(l.boundingSphere).applyMatrix4(a);let u;if(i)u=ee*.5;else{const m=Math.max(n.near,Ae.distanceToPoint(H.origin));u=ti(n,m,o.resolution)}if(Ae.radius+=u,H.intersectsSphere(Ae)===!1)return;l.boundingBox===null&&l.computeBoundingBox(),Ee.copy(l.boundingBox).applyMatrix4(a);let d;if(i)d=ee*.5;else{const m=Math.max(n.near,Ee.distanceToPoint(H.origin));d=ti(n,m,o.resolution)}Ee.expandByScalar(d),H.intersectsBox(Ee)!==!1&&(i?ys(this,t):Ss(this,n,t))}onBeforeRender(e){const t=this.material.uniforms;t&&t.resolution&&(e.getViewport(ft),this.material.uniforms.resolution.value.set(ft.z,ft.w))}}const Y=new q("#FDE9AB");function bs(r){const e=new Ue;e.add(new Z(new Re(50,32,16),new O({side:yt,vertexShader:"varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(0.05,0.045,0.04), vec3(0.012), smoothstep(-0.2, 0.6, h)); gl_FragColor = vec4(c, 1.0); }"})));const t=(s,a,l,o,u)=>{const d=new Z(new Wi(.5,48),new ri({color:l.clone().multiplyScalar(o)}));d.scale.set(s,a,1),d.position.copy(u),d.lookAt(0,0,0),e.add(d)};t(30,14,Y,2.4,new p(-24,14,-20)),t(3,40,new q("#ffffff"),3.2,new p(28,6,10)),t(40,4,new q("#ffd9a0"),1.2,new p(0,-8,30)),t(10,10,Y,1.4,new p(10,30,-10));const i=new Gi(r),n=i.fromScene(e,.03).texture;return i.dispose(),e.traverse(s=>{const a=s;a.geometry?.dispose(),a.material?.dispose?.()}),n}function pt(r){return r.low?new kt({color:r.tint??"#d9d9d9",metalness:0,roughness:.05,transparent:!0,opacity:.22,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:.05,depthWrite:!1}):new kt({color:"#ffffff",metalness:0,roughness:r.roughness??.05,transmission:1,thickness:r.thickness,ior:r.ior??1.5,dispersion:r.dispersion??4,attenuationColor:new q(r.tint??"#fff3d6"),attenuationDistance:r.tintDistance??8,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1,specularIntensity:1,envMapIntensity:1.3,clearcoat:.6,clearcoatRoughness:.08})}const Ms=()=>new Q({color:Y,metalness:1,roughness:.26,envMapIntensity:1.6}),Ts=()=>new Q({color:"#d7dbe0",metalness:.1,roughness:.18,emissive:"#ffffff",emissiveIntensity:.06,envMapIntensity:1.8}),Cs=(r=2.6)=>({color:Y.clone().multiplyScalar(r),transparent:!0,opacity:1,toneMapped:!1,depthWrite:!1});function Ps(){const r=document.createElement("canvas");r.width=512,r.height=256;const e=r.getContext("2d");e.fillStyle="#c8c8c8",e.fillRect(0,0,512,256);const t=12,i=6,n=3,s=(512-n*(t+1))/t,a=(256-n*(i+1))/i;for(let o=0;o<t;o+=1)for(let u=0;u<i;u+=1){const d=n+o*(s+n),m=n+u*(a+n),f=e.createLinearGradient(d,m,d+s,m+a);f.addColorStop(0,"#1d2333"),f.addColorStop(1,"#0e1119"),e.fillStyle=f,e.fillRect(d,m,s,a),e.fillStyle="rgba(220,220,220,.45)";for(const _ of[.33,.66])e.fillRect(d+s*_,m,1.2,a)}const l=new _t(r);return l.colorSpace=ke,l.anisotropy=8,l}const fi=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
    gl_Position.z = gl_Position.w; // always behind everything
  }
`,di=`
  float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
`;function Es(r){return new O({side:yt,depthWrite:!1,uniforms:{uSun:{value:r.clone().normalize()},uTime:{value:0},uGlow:{value:1}},vertexShader:fi,fragmentShader:`
      uniform vec3 uSun; uniform float uTime; uniform float uGlow;
      varying vec3 vDir;
      ${di}
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 top = vec3(0.006, 0.006, 0.008);
        vec3 horizon = vec3(0.075, 0.058, 0.04);
        vec3 col = mix(horizon, top, smoothstep(-0.05, 0.5, h));
        float s = max(dot(d, uSun), 0.0);
        float above = smoothstep(-0.12, 0.04, h);
        col += vec3(1.0, 0.8, 0.48) * (pow(s, 12.0) * 0.1 + pow(s, 90.0) * 0.45 + pow(s, 2600.0) * 4.0) * uGlow * above;
        col += vec3(0.99, 0.86, 0.6) * exp(-abs(h - 0.01) * 26.0) * 0.05 * uGlow;
        vec3 p = d * 260.0;
        vec3 cell = floor(p);
        float r = hash3(cell);
        float star = step(0.9975, r) * smoothstep(0.06, 0.35, h);
        star *= smoothstep(0.42, 0.0, length(fract(p) - 0.5));
        star *= 0.55 + 0.45 * sin(uTime * (1.5 + r * 3.0) + r * 60.0);
        col += vec3(star) * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `})}function ii(){return new O({side:yt,uniforms:{uTime:{value:0},uFocus:{value:new p(0,0,-1)},uStrength:{value:1},uCore:{value:1}},vertexShader:fi,fragmentShader:`
      uniform float uTime; uniform vec3 uFocus; uniform float uStrength; uniform float uCore;
      varying vec3 vDir;
      ${di}
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(vec3(0.02, 0.019, 0.018), vec3(0.006), smoothstep(-0.6, 0.8, d.y));
        float f = max(dot(d, normalize(uFocus)), 0.0);
        col += vec3(1.0, 0.86, 0.55) * (pow(f, 16.0) * 0.07 + pow(f, 140.0) * uCore) * uStrength;
        vec3 a = normalize(vec3(sin(uTime * 0.05) * 0.8, 0.5, -0.6));
        vec3 b = normalize(vec3(-0.7, -0.3, cos(uTime * 0.04) * 0.6 - 0.4));
        col += vec3(0.99, 0.88, 0.62) * (pow(max(dot(d, a), 0.0), 220.0) * 0.6 + pow(max(dot(d, b), 0.0), 320.0) * 0.7) * uCore;
        vec3 p = d * 180.0;
        float r = hash3(floor(p));
        col += vec3(step(0.998, r) * smoothstep(0.42, 0.0, length(fract(p) - 0.5)) * 0.5);
        gl_FragColor = vec4(col, 1.0);
      }
    `})}function mt(r,e,t=.06){const[i,n]=e,s=new Float32Array(r*3),a=new Float32Array(r);for(let u=0;u<r;u+=1)s[u*3]=i.x+Math.random()*(n.x-i.x),s[u*3+1]=i.y+Math.random()*(n.y-i.y),s[u*3+2]=i.z+Math.random()*(n.z-i.z),a[u]=Math.random();const l=new Ge;l.setAttribute("position",new Vt(s,3)),l.setAttribute("aSeed",new Vt(a,1));const o=new O({transparent:!0,depthWrite:!1,blending:St,uniforms:{uTime:{value:0},uSize:{value:t},uScale:{value:600},uOpacity:{value:1},uLo:{value:i.clone()},uHi:{value:n.clone()},uColor:{value:Y.clone()}},vertexShader:`
      attribute float aSeed;
      uniform float uTime; uniform float uSize; uniform float uScale; uniform vec3 uLo; uniform vec3 uHi;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        vec3 span = uHi - uLo;
        p.x = uLo.x + mod(p.x - uLo.x + uTime * (0.6 + aSeed * 1.2), span.x);
        p.y += sin(uTime * 0.6 + aSeed * 40.0) * 0.25;
        p.z += cos(uTime * 0.4 + aSeed * 30.0) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * uScale * (0.4 + aSeed) / -mv.z;
        vAlpha = (0.25 + 0.75 * aSeed) * smoothstep(0.5, 3.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uColor; uniform float uOpacity;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor * 1.4, a * vAlpha * uOpacity * 0.55);
      }
    `});return new ki(l,o)}function hi(r,e,t,i=!0){const n=document.createElement("canvas");n.width=r,n.height=e,t(n.getContext("2d"));const s=new _t(n);return i&&(s.colorSpace=ke),s.anisotropy=8,s}function As(){return hi(512,512,r=>{r.fillStyle="#16130f",r.fillRect(0,0,512,512),r.strokeStyle="rgba(253,233,171,.55)",r.lineWidth=2;for(let e=0;e<=512;e+=42.6)r.beginPath(),r.moveTo(e,0),r.lineTo(e,512),r.stroke(),r.beginPath(),r.moveTo(0,e),r.lineTo(512,e),r.stroke();r.strokeStyle="#fde9ab",r.lineWidth=8,r.strokeRect(10,10,492,492),r.fillStyle="#fde9ab";for(const[e,t]of[[10,10],[502,10],[10,502],[502,502]])r.beginPath(),r.arc(e,t,14,0,Math.PI*2),r.fill()})}function Bs(){return hi(512,256,r=>{r.fillStyle="#000000",r.fillRect(0,0,512,256);const e=12,t=6,i=3,n=(512-i*(e+1))/e,s=(256-i*(t+1))/t;r.fillStyle="rgba(253,233,171,.9)";for(let a=0;a<e;a+=1)for(let l=0;l<t;l+=1){const o=i+a*(n+i),u=i+l*(s+i);for(const d of[.33,.66])r.fillRect(o+n*d,u,1.6,s)}r.strokeStyle="#fde9ab",r.lineWidth=3,r.strokeRect(1.5,1.5,509,253)})}function zs(){const r=document.createElement("canvas");r.width=r.height=256;const e=r.getContext("2d"),t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(0,"rgba(255,246,224,1)"),t.addColorStop(.12,"rgba(255,240,205,.95)"),t.addColorStop(.2,"rgba(253,233,171,.35)"),t.addColorStop(.5,"rgba(253,233,171,.08)"),t.addColorStop(1,"rgba(253,233,171,0)"),e.fillStyle=t,e.fillRect(0,0,256,256);const i=new _t(r);return i.colorSpace=ke,new Vi(new Hi({map:i,transparent:!0,depthWrite:!1,blending:St,fog:!1}))}const Ie={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class fe{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Ds=new ji(-1,1,1,-1,0,1);class Fs extends Ge{constructor(){super(),this.setAttribute("position",new le([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new le([0,2,0,0,2,0],2))}}const Us=new Fs;class bt{constructor(e){this._mesh=new Z(Us,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ds)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class xt extends fe{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof O?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ce.clone(e.uniforms),this.material=new O({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new bt(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class si extends fe{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const n=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let a,l;this.inverse?(a=0,l=1):(a=1,l=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),s.buffers.stencil.setFunc(n.ALWAYS,a,4294967295),s.buffers.stencil.setClear(l),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(n.EQUAL,1,4294967295),s.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),s.buffers.stencil.setLocked(!0)}}class Rs extends fe{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Ls{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new z);this._width=i.width,this._height=i.height,t=new Le(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Oe}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new xt(Ie),this.copyPass.material.blending=Qi,this.clock=new qi}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let n=0,s=this.passes.length;n<s;n++){const a=this.passes[n];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),a.needsSwap){if(i){const l=this.renderer.getContext(),o=this.renderer.state.buffers.stencil;o.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),o.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}si!==void 0&&(a instanceof si?i=!0:a instanceof Rs&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new z);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,n)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}const Be={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class Os extends fe{constructor(){super(),this.uniforms=ce.clone(Be.uniforms),this.material=new Ki({name:Be.name,uniforms:this.uniforms,vertexShader:Be.vertexShader,fragmentShader:Be.fragmentShader}),this._fsQuad=new bt(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Xi.getTransfer(this._outputColorSpace)===$i&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yi?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ji?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Zi?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===li?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===es?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ts?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===is&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Ns extends fe{constructor(e,t,i=null,n=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new q}render(e,t,i){const n=e.autoClear;e.autoClear=!1;let s,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=n}}const Is={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new q(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class ue extends fe{constructor(e,t=1,i,n){super(),this.strength=t,this.radius=i,this.threshold=n,this.resolution=e!==void 0?new z(e.x,e.y):new z(256,256),this.clearColor=new q(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Le(s,a,{type:Oe}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){const m=new Le(s,a,{type:Oe});m.texture.name="UnrealBloomPass.h"+d,m.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(m);const f=new Le(s,a,{type:Oe});f.texture.name="UnrealBloomPass.v"+d,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),s=Math.round(s/2),a=Math.round(a/2)}const l=Is;this.highPassUniforms=ce.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new O({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];const o=[3,5,7,9,11];s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(o[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new z(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ce.clone(Ie.uniforms),this.blendMaterial=new O({uniforms:this.copyUniforms,vertexShader:Ie.vertexShader,fragmentShader:Ie.fragmentShader,blending:St,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new q,this._oldClearAlpha=1,this._basic=new ri,this._fsQuad=new bt(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),n=Math.round(t/2);this.renderTargetBright.setSize(i,n);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,n),this.renderTargetsVertical[s].setSize(i,n),this.separableBlurMaterials[s].uniforms.invSize.value=new z(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(e,t,i,n,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let l=this.renderTargetBright;for(let o=0;o<this.nMips;o++)this._fsQuad.material=this.separableBlurMaterials[o],this.separableBlurMaterials[o].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[o].uniforms.direction.value=ue.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[o]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[o].uniforms.colorTexture.value=this.renderTargetsHorizontal[o].texture,this.separableBlurMaterials[o].uniforms.direction.value=ue.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[o]),e.clear(),this._fsQuad.render(e),l=this.renderTargetsVertical[o];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){const t=[];for(let i=0;i<e;i++)t.push(.39894*Math.exp(-.5*i*i/(e*e))/e);return new O({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new z(.5,.5)},direction:{value:new z(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(e){return new O({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}ue.BlurDirectionX=new z(1,0);ue.BlurDirectionY=new z(0,1);const Gs={uniforms:{tDiffuse:{value:null},uMax:{value:8}},vertexShader:`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,fragmentShader:`
    uniform sampler2D tDiffuse; uniform float uMax;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float m = max(max(c.r, c.g), c.b);
      gl_FragColor = vec4(c.rgb * min(1.0, uMax / max(m, 1e-4)), c.a);
    }
  `},ks={uniforms:{tDiffuse:{value:null},uStrength:{value:0},uTime:{value:0},uFade:{value:0},uChroma:{value:.0012},uRes:{value:new z(1,1)}},vertexShader:`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uStrength; uniform float uTime; uniform float uFade; uniform float uChroma; uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    void main() {
      vec2 uv = vUv;
      float s = uStrength;
      // Tech displacement: slices shift sideways, in steps.
      float tick = floor(uTime * 18.0);
      float rows = mix(14.0, 70.0, hash(vec2(tick, 3.0)));
      float slice = floor(uv.y * rows);
      float on = step(0.62, hash(vec2(slice, tick)));
      uv.x += (hash(vec2(slice * 1.7, tick)) - 0.5) * 0.14 * s * on;
      // Frost: the image bends through crystalline noise.
      vec2 fq = uv * vec2(uRes.x / uRes.y, 1.0) * 9.0;
      vec2 fn = vec2(noise(fq + uTime * 0.4) + 0.5 * noise(fq * 2.7 - uTime * 0.3), noise(fq.yx - uTime * 0.35) + 0.5 * noise(fq.yx * 2.3 + uTime * 0.2)) - 0.75;
      uv += fn * 0.03 * s;
      // Chromatic aberration, radial.
      vec2 dir = uv - 0.5;
      float ca = uChroma + s * 0.028;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + dir * ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - dir * ca).b;
      // Frost highlights.
      // Vignette and grain.
      float v = smoothstep(1.0, 0.3, length((vUv - 0.5) * vec2(1.1, 1.0)));
      col *= mix(0.62, 1.0, v);
      col += (hash(vUv * uRes + fract(uTime) * 100.0) - 0.5) * 0.035;
      col *= 1.0 - uFade;
      gl_FragColor = vec4(col, 1.0);
    }
  `};function Vs(r,e,t){const i=new Ls(r),n=new Ns(e,t),s=new ue(new z(256,256),.39,.41,.68),a=new xt(ks);i.addPass(n);const l=new xt(Gs);return i.addPass(l),i.addPass(s),i.addPass(a),i.addPass(new Os),{composer:i,bloom:s,clamp:l,setScene(o){n.scene=o},set(o){const u=a.uniforms;o.strength!==void 0&&(u.uStrength.value=o.strength),o.time!==void 0&&(u.uTime.value=o.time),o.fade!==void 0&&(u.uFade.value=o.fade)},setSize(o,u,d){i.setPixelRatio(d),i.setSize(o,u),s.resolution.set(o/2,u/2),a.uniforms.uRes.value.set(o*d,u*d)},render(){i.render()},dispose(){i.dispose(),s.dispose(),a.dispose()}}}const Hs=ai.lerp,ae=(r,e=0,t=1)=>Math.min(t,Math.max(e,r)),vt=9,pi=[0,3,1],ze=r=>pi.indexOf(r);function Ws(r){const e=Math.min(innerWidth,innerHeight)<700,t=navigator.hardwareConcurrency??8,i=r.getContext(),n=i.getExtension("WEBGL_debug_renderer_info"),s=n?String(i.getParameter(n.UNMASKED_RENDERER_WEBGL)):"";return/swiftshader|llvmpipe|software/i.test(s)?"medium":e||t<=4?"low":"high"}async function Ks(r,{reducedMotion:e,onProgress:t,shown:i}){let n;try{n=new ss({canvas:r,antialias:!0,powerPreference:"high-performance"})}catch{return null}n.toneMapping=li,n.toneMappingExposure=.85,n.outputColorSpace=ke;let s=Ws(n);const a=s==="low",l=[],o=c=>(l.push(c),c),u=o(bs(n)),d=new ns,m=new Map,f=()=>t([...m.values()].reduce((c,h)=>c+h,0)/Math.max(1,m.size)),_=new fs(d).setMeshoptDecoder(ds),S=c=>new Promise((h,g)=>{m.set(c,0),_.load(c,v=>{m.set(c,1),f(),h(v)},v=>{v.total&&m.set(c,v.loaded/v.total),f()},g)}),E=c=>new Promise(h=>{m.set(c,0),new us(d).load(c,g=>{m.set(c,1),f(),h(g)})});let N;try{N=await Promise.all([S(at("models/dunes.glb")),S(at("models/blocks.glb")),E(at("textures/sand-nor.jpg"))])}catch{return n.dispose(),null}const[te,Ve,D]=N;o(D);const w=new os(35,1,.05,900),A=new Ue;A.environment=u,A.environmentIntensity=.55;const mi=new q(.075,.058,.04);A.fog=new as(mi,.011);const Mt=new p(-.42,.06,-1).normalize(),He=new Z(o(new Re(400,48,24)),o(Es(Mt)));A.add(He),A.add(new rt("#2a2d36","#0d0b09",.55));const We=new lt("#ffd9a0",2.1);We.position.copy(Mt).multiplyScalar(80),A.add(We,We.target);const Tt=new lt("#9aa4b5",.35);Tt.position.set(30,40,50),A.add(Tt);const Ct=te.scene.getObjectByProperty("type","Mesh");D.wrapS=D.wrapT=rs,D.repeat.set(80,80);const je=o(new Q({color:"#57493a",roughness:.96,metalness:0,normalMap:D,vertexColors:!0,envMapIntensity:.4}));je.normalScale.set(.55,.55);const Pt={value:0};je.onBeforeCompile=c=>{c.uniforms.uGlow=Pt,c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vSandPos;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vSandPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vSandPos;
uniform float uGlow;`).replace("#include <color_fragment>","diffuseColor.rgb *= pow(vColor.rgb, vec3(4.0));").replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
float sandR = length(vSandPos.xz - vec2(0.0, 0.3));
totalEmissiveRadiance += vec3(0.99, 0.86, 0.55) * uGlow * (exp(-sandR * sandR / 9.0) * 0.55 + exp(-sandR / 6.0) * 0.08);`)},Ct.material=je,A.add(Ct);const Et=new Ht,ge=o(pt({thickness:.7,dispersion:1.2,low:a,tint:"#f2cf86",tintDistance:1.1,roughness:.14}));ge.emissive.set("#3a2c12");const Qe=[],vi=hs();for(const c of vi){o(c.geometry),c.material=ge;const h=o(new ci({color:Cs(1.8).color,linewidth:1.6,transparent:!0,opacity:0,toneMapped:!1,depthWrite:!1,alphaToCoverage:!1}));Qe.push(h);const g=o(new ui().fromEdgesGeometry(o(new ls(c.geometry,28))));c.add(new _s(g,h)),Et.add(c)}A.add(Et);const xe=mt(a?500:1400,[new p(-30,-1,-40),new p(30,12,40)]);A.add(xe),o(xe.geometry),o(xe.material);const gi=new Wt([new p(0,3.1,30),new p(7,3.6,15),new p(3.2,3.3,6),new p(.35,3.1,1.1)]),xi=new Wt([new p(0,3.4,0),new p(0,3.2,0),new p(.2,3.1,0),new p(.1,3,-6)]),K=new Ue;K.environment=u;const qe=o(ii());K.add(new Z(o(new Re(300,48,24)),qe)),K.add(new rt("#3a3428","#0a0a0a",.6));const At=new jt("#fde9ab",18,30,1.6);K.add(At);const Ke=o(pt({thickness:.6,dispersion:6,low:a})),Bt=[];for(let c=0;c<3;c+=1){const h=[];for(let U=0;U<9;U+=1)h.push(new p((Math.random()-.5)*.7,(Math.random()-.5)*2.4,(Math.random()-.5)*.35));const g=o(new ws(h)),v=a?8:16,x=new cs(g,Ke,v),G=[],J=[];for(let U=0;U<v;U+=1){const C=new Qt,P=Math.random()*Math.PI*2,B=2.2+Math.random()*5;C.position.set(Math.cos(P)*B,Math.sin(P)*B*.6,6-Math.random()*26),C.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3),C.scale.setScalar(.5+Math.random()*1.1),G.push(C),J.push(new p(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.25))}Bt.push({mesh:x,spin:J,base:G}),K.add(x)}const we=mt(a?400:1e3,[new p(-10,-6,-24),new p(10,6,10)],.05);K.add(we),o(we.geometry),o(we.material);const R=new Ue;R.environment=u,R.environmentIntensity=.56;const ye=o(ii());R.add(new Z(o(new Re(300,48,24)),ye)),ye.uniforms.uCore.value=0;const de=zs();o(de.material.map),o(de.material),de.scale.setScalar(150),R.add(de);const zt=new p(.18,.06,-1).normalize();R.add(new rt("#3a3428","#0a0a0a",.35));const Dt=new lt("#fff3dc",3);Dt.position.set(-6,8,8),R.add(Dt);const Ft=new jt("#fde9ab",78,30,1.5);R.add(Ft);const Xe=o(pt({thickness:.85,dispersion:4.6,low:a}));for(const c of[Xe,Ke])c.clearcoat=.38,c.clearcoatRoughness=.055,c.roughness=.045,c.specularIntensity=1,c.envMapIntensity=.96;const wi=o(Ms()),yi=o(Ts()),Si=o(Ps()),_i=o(Bs()),Ut=o(As()),$e=o(new Q({color:Y,metalness:.7,roughness:.28,envMapIntensity:1.4,emissive:Y,emissiveIntensity:.22})),bi={Glass:Xe,Gold:$e,Inclusion:yi,Dark:o(new Q({color:"#0d0d0e",roughness:.45,metalness:.5,emissive:Y,emissiveIntensity:.08})),Cells:o(new Q({color:"#ffffff",map:Si,roughness:.3,metalness:.3,emissive:"#ffffff",emissiveMap:_i,emissiveIntensity:.8})),Layer:o(new Q({color:"#e8e8e8",roughness:.2,metalness:.05,emissive:"#fff7e6",emissiveIntensity:.1,transparent:!0,opacity:.85})),Sand:o(new Q({color:"#ffffff",map:Ut,roughness:.9,emissive:"#ffffff",emissiveMap:Ut,emissiveIntensity:.3}))},he=o(new Q({color:"#ffffff",roughness:.3,emissive:"#ffffff",emissiveIntensity:.6})),Mi={B3_Bonds:he,B0_Arrow:$e,B0_Coins:$e,B1_Frame:he,B2_Core:he,B2_Footings:he,B0_PlinthEdge:he},Ye=[];for(let c=0;c<qt;c+=1){const h=Ve.scene.getObjectByName(`Block${pi[c]}`),g=new Ht;if(h)for(const v of[...h.children]){const x=v;if(x.isMesh){const G=x.material.name;x.material=Mi[x.name]??bi[G]??wi,G==="Glass"&&(x.renderOrder=2)}g.add(v)}g.position.set(0,-c*vt,0),R.add(g),Ye.push(g)}const ie=c=>Ye[ze(c)],Ti=Array.from({length:7},(c,h)=>ie(0)?.getObjectByName(`B0_Bar${h}`)).filter(Boolean),Se=ie(2)?.getObjectByName("B2_Chimney"),Je=ie(2)?.getObjectByName("B2_Rings"),Ci=Je?.position.y??0,Ze=new Map,Rt=(c,h)=>{if(!c)return;let g=Ze.get(c);if(!g){const x=c.geometry;x.computeBoundingBox(),g={y:c.position.y,sy:c.scale.y,min:x.boundingBox.min.y},Ze.set(c,g)}const v=Math.max(.02,h);c.scale.y=g.sy*v,c.position.y=g.y+g.sy*g.min*(1-v)},et=ie(1)?.getObjectByName("B1_Panels"),Pi=et?.position.clone()??new p,Ei=new p(0,Math.cos(38*Math.PI/180),Math.sin(38*Math.PI/180)),Ai=[ie(3)?.getObjectByName("B3_Atoms"),ie(3)?.getObjectByName("B3_Bonds")].filter(Boolean),_e=mt(a?400:900,[new p(-10,-vt*(qt-1)-6,-10),new p(10,6,8)],.045);R.add(_e),o(_e.geometry),o(_e.material);const pe=Vs(n,A,w);l.push(pe);let tt=0,be=0,X=!1,Me=0,it=!1,se=e?1:0;const I={x:0,y:0,sx:0,sy:0},F={x:0,y:0,vx:0,vy:0},ne=new p,Bi=new p,oe=new Qt;let Lt=A;i.then(()=>{if(e)return;const c=performance.now(),h=g=>{se=ae((g-c)/3200),se<1&&!it&&requestAnimationFrame(h)};requestAnimationFrame(h)});function zi(c,h,g){const v=ps(c),x=h/1e3;I.sx+=(I.x-I.sx)*Math.min(1,g*3),I.sy+=(I.y-I.sy)*Math.min(1,g*3);const G=e?0:I.sx,J=e?0:I.sy;let U;if(v.scene==="land"){U=A;const C=j(v.local);gi.getPoint(C,w.position),xi.getPoint(C,ne),w.position.addScaledVector(Bi.set(0,2.5,8),1-j(se)),w.position.x+=G*1.2*(1-C*.8),w.position.y+=-J*.6*(1-C*.8),w.lookAt(ne),Pt.value=j(se*1.3),Qe.forEach((P,B)=>P.opacity=j(se*1.6-B*.09)*(.75+.25*Math.sin(x*1.3+B))),He.material.uniforms.uGlow.value=.55+.45*j(se),He.material.uniforms.uTime.value=x,xe.material.uniforms.uTime.value=x,ge.dispersion=a?0:2+v.local*3}else if(v.scene==="manifesto"){U=K;const C=v.local;w.position.set(Math.sin(C*2.2)*.8+G*.6,Math.cos(C*1.6)*.4-J*.4,Hs(7,-8,C)),ne.set(Math.sin(C*2.2+.6)*.5,0,w.position.z-10),w.lookAt(ne),At.position.set(Math.sin(x*.4)*4,2,w.position.z-9);for(const P of Bt)P.base.forEach((B,$)=>{oe.position.copy(B.position),oe.position.y+=Math.sin(x*.5+$)*.2,oe.rotation.set(B.rotation.x+x*P.spin[$].x,B.rotation.y+x*P.spin[$].y,B.rotation.z+x*P.spin[$].z),oe.scale.copy(B.scale),oe.updateMatrix(),P.mesh.setMatrixAt($,oe.matrix)}),P.mesh.instanceMatrix.needsUpdate=!0;qe.uniforms.uTime.value=x,qe.uniforms.uFocus.value.set(Math.sin(x*.1),.2,-1),we.material.uniforms.uTime.value=x}else{U=R;const C=j(ae((c-.48)/.04)),P=-v.block*vt,B=r.clientWidth<r.clientHeight;w.position.set(G*.8,P+(1-C)*6+.6-J*.4,B?12:8.2),ne.set(0,P,0),w.lookAt(ne),Ft.position.set(-2,P+1.5,-5),ye.uniforms.uTime.value=x,ye.uniforms.uFocus.value.copy(zt),de.position.copy(w.position).addScaledVector(zt,280),e||(F.y+=F.vy,F.x+=F.vx,F.vy*=.93,F.vx*=.93,F.x*=.96),Ye.forEach((y,W)=>{const Te=1-ae(Math.abs(v.block-W));y.visible=Math.abs(v.block-W)<1.4,y.rotation.y=-.35+(e?0:Math.sin(x*.32+W*1.7)*.5)+F.y*Te+G*.35*Te,y.rotation.x=.18+F.x*Te+J*.15*Te,y.position.x=Math.sin(x*.3+W)*.05});const $=y=>ae((v.block-(y-.6))/.6),Nt=y=>v.blockIndex===y?j(v.blockLocal*2.2):v.block>y?1:0,It=y=>y===0?Nt(0):Math.max($(y)*.6,v.block>=y?.6+.4*Nt(y):0),Ui=It(ze(0));if(Ti.forEach((y,W)=>Rt(y,j(Ui*1.6-W*.09))),et){const y=1-j($(ze(1)));et.position.copy(Pi).addScaledVector(Ei,y*.45)}const Gt=Se?It(ze(2)):0;if(Rt(Se,Gt),Se&&Je){const y=Ze.get(Se),W=y.y+y.sy*y.min;Je.position.y=W+(Ci-W)*Math.max(.02,Gt)}for(const y of Ai)y.rotation.y=x*.25;_e.material.uniforms.uTime.value=x}U!==Lt&&(Lt=U,pe.setScene(U)),pe.set({strength:e?0:v.transition,time:x,fade:v.fade})}function Di(){const c=r.clientWidth,h=s==="high"?1.75:s==="medium"?1.5:1.25,g=Math.min(window.devicePixelRatio||1,c<860?Math.min(h,1.5):h);return n.setPixelRatio(g),n.transmissionResolutionScale=s==="high"?1:.5,g}function st(){const c=r.clientWidth,h=r.clientHeight;if(!c||!h)return;const g=Di();n.setSize(c,h,!1),pe.setSize(c,h,g);for(const v of Qe)v.resolution.set(c*g,h*g);w.aspect=c/h,w.fov=c/h<1?50:35,c>=900?w.setViewOffset(c,h,-c*.12,0,c,h):w.setViewOffset(c,h,0,h*.12,c,h),w.updateProjectionMatrix(),X||ot(performance.now())}const me=[];function Fi(c){if(!(s==="low"||me.length>150)&&(me.push(c),me.length===150)){const h=me.slice(40).sort((v,x)=>v-x);if(h[Math.floor(h.length/2)]>.024){if(s=s==="high"?"medium":"low",s==="low")for(const v of[ge,Ke,Xe])v.transmission=0,v.transparent=!0,v.opacity=.22,v.depthWrite=!1,v.needsUpdate=!0;st(),me.length=0}}}let nt=performance.now();function ot(c){const h=Math.min(.1,Math.max(.001,(c-nt)/1e3));nt=c,be+=(tt-be)*(e?1:1-Math.exp(-h*5)),zi(be,c,h),pe.render(),X&&Fi(h)}function Ot(c){X&&(ot(c),Me=requestAnimationFrame(Ot))}return st(),{setProgress(c){tt=ae(c),e&&(be=tt),X||ot(performance.now())},setPointer(c,h){I.x=c,I.y=h},drag(c,h){F.vy+=c*.004,F.vx=ae(F.vx+h*.002,-.05,.05)},resize:st,start(){X||it||(X=!0,nt=performance.now(),Me=requestAnimationFrame(Ot))},stop(){X=!1,cancelAnimationFrame(Me)},dispose(){it=!0,X=!1,cancelAnimationFrame(Me);for(const c of[A,K,R])c.traverse(h=>{const g=h;g.geometry instanceof Ge&&g.geometry.dispose()});for(const c of l)c.dispose();n.dispose(),n.forceContextLoss()}}}export{Ks as createJourney};
