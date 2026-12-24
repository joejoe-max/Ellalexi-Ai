import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../lib/liveLegalSearch.js",()=>({searchLiveLegalSources:vi.fn()}));
vi.mock("../../src/_lib/reasoning.js",()=>({generateWithFallback:vi.fn()}));
import { searchLiveLegalSources } from "../lib/liveLegalSearch.js";
import { generateWithFallback } from "../../src/_lib/reasoning.js";
import research from "./research.js";
function response(){return{status:vi.fn().mockReturnThis(),json:vi.fn().mockReturnThis(),setHeader:vi.fn()};}
afterEach(()=>vi.clearAllMocks());
describe("live legal research handler",()=>{
 it("validates an empty question",async()=>{
  const res=response();await research({method:"POST",body:{question:" "}},res);
  expect(res.status).toHaveBeenCalledWith(400);expect(searchLiveLegalSources).not.toHaveBeenCalled();
 });
 it("does not invent an answer when no trusted source pages are retrieved",async()=>{
  searchLiveLegalSources.mockResolvedValue({sources:[],warnings:["No eligible sources."]});
  const res=response();await research({method:"POST",body:{question:"What are my tenancy rights?"}},res);
  expect(res.status).toHaveBeenCalledWith(200);expect(res.json.mock.calls[0][0].sources).toEqual([]);
  expect(generateWithFallback).not.toHaveBeenCalled();
 });
 it("grounds the answer in retrieved source excerpts and returns source links",async()=>{
  searchLiveLegalSources.mockResolvedValue({sources:[{title:"Official Act",publisher:"Nigerian source",url:"https://example.gov.ng/act",authority:"Primary legislation",status:"Retrieved",excerpt:"The retrieved legal text."}],warnings:[]});
  generateWithFallback.mockResolvedValue({text:"The retrieved provision says this [1]."});
  const res=response();await research({method:"POST",body:{question:"Explain this law"}},res);
  expect(generateWithFallback).toHaveBeenCalledWith(expect.objectContaining({stage:"legal_research"}));
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json.mock.calls[0][0].sources[0].url).toBe("https://example.gov.ng/act");
 });
});
