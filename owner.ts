// Only a verifier is shipped. The owner key is delivered privately.
const ownerVerifier = "d7731ae220fcf245d5203ac6e50ae570f88427a9972dd307fd326c7846a4afda"
const ownerSessionMs = 15*60*1000
async function verifyOwnerKey(key: string) {
  if(typeof key!=="string" || key.length>128) return false
  const bits=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("coroas-owner-v1:"+key.trim()))
  return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,"0")).join("")===ownerVerifier
}
