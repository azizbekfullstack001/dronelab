-- Yangi «Rozetka montaji va internet» mashg'uloti (L11) uchun tangalar. Supabase, SQL Editor da bir marta RUN qilinadi.
-- Faqat vazifalar ro'yxatini yangilaydi: talabalar hisobi, tangalari va nishonlari o'zgarmaydi.
begin;
-- TASKS-BEGIN
delete from public.tasks;
insert into public.tasks(lab, task, kind, coins, ord, fin) values
  ('oxu','L1.1','step',5,1,false), ('oxu','L1.2','step',5,2,false), ('oxu','L1.3','step',5,3,false), ('oxu','L1.4','step',5,4,false), ('oxu','L1.5','step',5,5,false), ('oxu','L1.6','step',5,6,false),
  ('oxu','L1','lesson',40,7,true), ('oxu','L2.1','step',5,8,false), ('oxu','L2.2','step',5,9,false), ('oxu','L2.3','step',5,10,false), ('oxu','L2.4','step',5,11,false), ('oxu','L2.5','step',5,12,false),
  ('oxu','L2.6','step',5,13,false), ('oxu','L2','lesson',40,14,true), ('oxu','LSW.1','step',5,15,false), ('oxu','LSW.2','step',5,16,false), ('oxu','LSW.3','step',5,17,false), ('oxu','LSW.4','step',5,18,false),
  ('oxu','LSW.5','step',5,19,false), ('oxu','LSW.6','step',5,20,false), ('oxu','LSW.7','step',5,21,false), ('oxu','LSW.8','step',5,22,false), ('oxu','LSW.9','step',5,23,false), ('oxu','LSW.10','step',5,24,false),
  ('oxu','LSW','lesson',60,25,true), ('oxu','L3.1','step',5,26,false), ('oxu','L3.2','step',5,27,false), ('oxu','L3.3','step',5,28,false), ('oxu','L3','lesson',40,29,true), ('oxu','L4.1','step',5,30,false),
  ('oxu','L4.2','step',5,31,false), ('oxu','L4.3','step',5,32,false), ('oxu','L4.4','step',5,33,false), ('oxu','L4.5','step',5,34,false), ('oxu','L4','lesson',50,35,true), ('oxu','L5.1','step',5,36,false),
  ('oxu','L5.2','step',5,37,false), ('oxu','L5.3','step',5,38,false), ('oxu','L5.4','step',5,39,false), ('oxu','L5.5','step',5,40,false), ('oxu','L5.6','step',5,41,false), ('oxu','L5.7','step',5,42,false),
  ('oxu','L5','lesson',60,43,true), ('oxu','L6.1','step',5,44,false), ('oxu','L6.2','step',5,45,false), ('oxu','L6.3','step',5,46,false), ('oxu','L6.4','step',5,47,false), ('oxu','L6.5','step',5,48,false),
  ('oxu','L6.6','step',5,49,false), ('oxu','L6','lesson',60,50,true), ('oxu','L7.1','step',5,51,false), ('oxu','L7.2','step',5,52,false), ('oxu','L7.3','step',5,53,false), ('oxu','L7.4','step',5,54,false),
  ('oxu','L7.5','step',5,55,false), ('oxu','L7.6','step',5,56,false), ('oxu','L7.7','step',5,57,false), ('oxu','L7','lesson',80,58,true), ('oxu','L9.1','step',5,59,false), ('oxu','L9.2','step',5,60,false),
  ('oxu','L9.3','step',5,61,false), ('oxu','L9.4','step',5,62,false), ('oxu','L9.5','step',5,63,false), ('oxu','L9.6','step',5,64,false), ('oxu','L9','lesson',80,65,true), ('oxu','L8.1','step',5,66,false),
  ('oxu','L8.2','step',5,67,false), ('oxu','L8.3','step',5,68,false), ('oxu','L8.4','step',5,69,false), ('oxu','L8.5','step',5,70,false), ('oxu','L8.6','step',5,71,false), ('oxu','L8.7','step',5,72,false),
  ('oxu','L8','lesson',80,73,true), ('oxu','L11.1','step',5,74,false), ('oxu','L11.2','step',5,75,false), ('oxu','L11.3','step',5,76,false), ('oxu','L11.4','step',5,77,false), ('oxu','L11.5','step',5,78,false),
  ('oxu','L11.6','step',5,79,false), ('oxu','L11.7','step',5,80,false), ('oxu','L11.8','step',5,81,false), ('oxu','L11','lesson',80,82,false), ('oxu','L10.1','step',5,83,false), ('oxu','L10.2','step',5,84,false),
  ('oxu','L10.3','step',5,85,false), ('oxu','L10.4','step',5,86,false), ('oxu','L10.5','step',5,87,false), ('oxu','L10.6','step',5,88,false), ('oxu','L10.7','step',5,89,false), ('oxu','L10','lesson',90,90,true),
  ('oxu','b-mount','stage',15,91,false), ('oxu','b-core','stage',40,92,false), ('oxu','b-power','stage',25,93,false), ('oxu','b-tidy','stage',20,94,false), ('oxu','b-room','stage',100,95,false), ('oxu','b-cable1','stage',10,96,false),
  ('oxu','b-cable5','stage',30,97,false), ('oxu','b-cable12','stage',60,98,false), ('oxu','b-floors','stage',40,99,false), ('oxu','b-ping','stage',25,100,false), ('oxu','b-ping4','stage',50,101,false), ('oxu','b-pingfl','stage',50,102,false),
  ('oxu','b-route','stage',60,103,false), ('oxu','b-wifi','stage',50,104,false), ('oxu','b-name','stage',20,105,false), ('oxu','b-dhcp','stage',40,106,false), ('oxu','b-vlan','stage',50,107,false), ('oxu','b-wlc','stage',80,108,false),
  ('oxu','crimp-straight','step',15,109,false), ('oxu','crimp-cross','step',15,110,false), ('net','cable.1','step',5,1,false), ('net','cable.2','step',5,2,false), ('net','cable.3','step',5,3,false), ('net','cable.4','step',5,4,false),
  ('net','cable','lesson',40,5,true), ('net','lan.1','step',5,6,false), ('net','lan.2','step',5,7,false), ('net','lan.3','step',5,8,false), ('net','lan.4','step',5,9,false), ('net','lan.5','step',5,10,false),
  ('net','lan','lesson',40,11,true), ('net','console.1','step',5,12,false), ('net','console.2','step',5,13,false), ('net','console.3','step',5,14,false), ('net','console.4','step',5,15,false), ('net','console.5','step',5,16,false),
  ('net','console','lesson',40,17,true), ('net','router.1','step',5,18,false), ('net','router.2','step',5,19,false), ('net','router.3','step',5,20,false), ('net','router.4','step',5,21,false), ('net','router.5','step',5,22,false),
  ('net','router.6','step',5,23,false), ('net','router.7','step',5,24,false), ('net','router','lesson',50,25,true), ('net','web.1','step',5,26,false), ('net','web.2','step',5,27,false), ('net','web.3','step',5,28,false),
  ('net','web.4','step',5,29,false), ('net','web','lesson',50,30,true), ('net','dhcp.1','step',5,31,false), ('net','dhcp.2','step',5,32,false), ('net','dhcp.3','step',5,33,false), ('net','dhcp.4','step',5,34,false),
  ('net','dhcp.5','step',5,35,false), ('net','dhcp','lesson',60,36,true), ('net','vlan.1','step',5,37,false), ('net','vlan.2','step',5,38,false), ('net','vlan.3','step',5,39,false), ('net','vlan.4','step',5,40,false),
  ('net','vlan.5','step',5,41,false), ('net','vlan.6','step',5,42,false), ('net','vlan','lesson',60,43,true), ('net','portsec.1','step',5,44,false), ('net','portsec.2','step',5,45,false), ('net','portsec.3','step',5,46,false),
  ('net','portsec.4','step',5,47,false), ('net','portsec.5','step',5,48,false), ('net','portsec','lesson',60,49,true), ('net','static.1','step',5,50,false), ('net','static.2','step',5,51,false), ('net','static.3','step',5,52,false),
  ('net','static.4','step',5,53,false), ('net','static.5','step',5,54,false), ('net','static','lesson',70,55,true), ('net','roas.1','step',5,56,false), ('net','roas.2','step',5,57,false), ('net','roas.3','step',5,58,false),
  ('net','roas.4','step',5,59,false), ('net','roas.5','step',5,60,false), ('net','roas','lesson',80,61,true), ('vr','place','stage',20,1,true), ('vr','wire','stage',30,2,true), ('vr','usb','stage',10,3,true),
  ('vr','run','stage',40,4,true), ('vr','solder','lesson',60,5,true), ('vr','proj-1','lesson',30,6,false), ('vr','proj-3','lesson',50,7,false), ('vr','proj-5','lesson',70,8,true), ('vr','proj-10','lesson',90,9,false),
  ('vr','proj-20','lesson',110,10,false), ('circuit','sim-1','lesson',15,1,false), ('circuit','sim-3','lesson',25,2,false), ('circuit','sim-5','lesson',35,3,false), ('circuit','sim-10','lesson',45,4,true), ('circuit','sim-15','lesson',55,5,false),
  ('circuit','sim-20','lesson',65,6,false), ('circuit','sim-30','lesson',75,7,false), ('circuit','own-1','lesson',40,8,true), ('circuit','own-2','lesson',80,9,true), ('drone','parts','stage',20,1,true), ('drone','frame','stage',20,2,true),
  ('drone','motors','stage',20,3,true), ('drone','stack','stage',25,4,true), ('drone','solder','stage',40,5,true), ('drone','close','stage',20,6,true), ('drone','test','stage',30,7,true), ('drone','props','stage',20,8,true),
  ('drone','build','lesson',60,9,true), ('drone','mission','lesson',80,10,true), ('car','parts','stage',10,1,true), ('car','motors','stage',20,2,true), ('car','decks','stage',25,3,true), ('car','power','stage',20,4,true),
  ('car','wiring','stage',40,5,true), ('car','code','stage',30,6,true), ('car','drive','lesson',70,7,true), ('sort','konveyer','stage',20,1,true), ('sort','qol','stage',25,2,true), ('sort','elektronika','stage',20,3,true),
  ('sort','ulash','stage',40,4,true), ('sort','kalibr','stage',30,5,true), ('sort','kod','stage',40,6,true), ('sort','ishga','lesson',70,7,true), ('fire','shassi','stage',20,1,true), ('fire','suv','stage',25,2,true),
  ('fire','sensor','stage',20,3,true), ('fire','ulash','stage',40,4,true), ('fire','kod','stage',40,5,true), ('fire','ishga','lesson',70,6,true), ('game','kabel-1','game',20,1,true), ('game','kabel-2','game',35,2,true),
  ('game','kabel-3','game',50,3,true), ('game','paket-1','game',25,4,true), ('game','paket-2','game',40,5,true), ('game','paket-3','game',55,6,true), ('game','subnet-1','game',25,7,true), ('game','subnet-2','game',40,8,true),
  ('game','subnet-3','game',55,9,true), ('game','port-1','game',20,10,true), ('game','port-2','game',35,11,true), ('game','port-3','game',50,12,true), ('game','rezistor-1','game',20,13,true), ('game','rezistor-2','game',35,14,true),
  ('game','rezistor-3','game',50,15,true);
commit;
select count(*) as vazifalar, count(*) filter (where task like 'L11%') as yangi from public.tasks;   -- kutilgan: 235 va 9
