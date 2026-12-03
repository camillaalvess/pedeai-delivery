import React, { useState, useEffect } from 'react';
import { MapPin, Save, Check, Home, PlusCircle } from 'lucide-react';
import type { Customer } from './types';
import { apiService } from './api';
import { useApp } from './AppContext';
import { formatPhone } from './formatters';

interface CustomerFormProps {
  onSuccess?: () => void;
  compact?: boolean;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({ onSuccess, compact = false }) => {
  const { activeCustomer, setActiveCustomer, showToast } = useApp();
  const [savedCustomers, setSavedCustomers] = useState<Customer[]>([]);
  const [saving, setSaving] = useState(false);

  const [nome, setNome] = useState(activeCustomer?.nome || '');
  const [telefone, setTelefone] = useState(activeCustomer?.telefone || '');
  const [email, setEmail] = useState(activeCustomer?.email || '');
  const [rua, setRua] = useState(activeCustomer?.endereco.rua || '');
  const [numero, setNumero] = useState(activeCustomer?.endereco.numero || '');
  const [bairro, setBairro] = useState(activeCustomer?.endereco.bairro || '');
  const [complemento, setComplemento] = useState(activeCustomer?.endereco.complemento || '');
  const [referencia, setReferencia] = useState(activeCustomer?.endereco.referencia || '');

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    apiService.getClientes().then(setSavedCustomers).catch(() => {});
  }, []);

  const fillCustomerData = (customer: Customer) => {
    setActiveCustomer(customer);
    setNome(customer.nome);
    setTelefone(customer.telefone);
    setEmail(customer.email);
    setRua(customer.endereco.rua);
    setNumero(customer.endereco.numero);
    setBairro(customer.endereco.bairro);
    setComplemento(customer.endereco.complemento || '');
    setReferencia(customer.endereco.referencia || '');
    setErrors({});
    showToast('info', `Endereço de ${customer.nome} selecionado.`);
  };

  const handleNewCustomer = () => {
    setActiveCustomer(null);
    setNome('');
    setTelefone('');
    setEmail('');
    setRua('');
    setNumero('');
    setBairro('');
    setComplemento('');
    setReferencia('');
    setErrors({});
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!nome.trim() || nome.trim().length < 3) {
      newErrors.nome = 'Informe seu nome completo (mínimo 3 letras).';
    }
    const phoneDigits = telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      newErrors.telefone = 'Informe um telefone válido com DDD.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Informe um e-mail válido.';
    }
    if (!rua.trim()) newErrors.rua = 'Informe o nome da rua/avenida.';
    if (!numero.trim()) newErrors.numero = 'Informe o número.';
    if (!bairro.trim()) newErrors.bairro = 'Informe o bairro.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('error', 'Verifique os campos destacados no formulário.');
      return;
    }

    try {
      setSaving(true);
      const saved = await apiService.saveCliente({
        id: activeCustomer?.id,
        nome: nome.trim(),
        telefone,
        email: email.trim(),
        endereco: {
          rua: rua.trim(),
          numero: numero.trim(),
          bairro: bairro.trim(),
          complemento: complemento.trim() || undefined,
          referencia: referencia.trim() || undefined,
        },
      });
      setActiveCustomer(saved);
      setSavedCustomers((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev];
      });
      showToast('success', 'Endereço e dados salvos com sucesso!');
      if (onSuccess) onSuccess();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erro ao salvar cadastro.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={
        compact
          ? 'space-y-4'
          : 'max-w-2xl mx-auto bg-white p-5 sm:p-7 rounded-2xl border border-stone-200 shadow-xs space-y-6'
      }
    >
      {/* Cabeçalho estilo Perfil iFood */}
      {!compact && (
        <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-700 font-extrabold text-base flex items-center justify-center shrink-0">
              {activeCustomer ? getInitials(activeCustomer.nome) : 'PA'}
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-stone-900">
                {activeCustomer ? activeCustomer.nome : 'Identificação & Entrega'}
              </h1>
              <p className="text-xs sm:text-sm text-stone-500">
                Gerencie seus dados e endereço de entrega
              </p>
            </div>
          </div>

          {activeCustomer && (
            <button
              type="button"
              onClick={handleNewCustomer}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Novo cadastro</span>
            </button>
          )}
        </div>
      )}

      {/* Cards de Endereços Salvos estilo iFood */}
      {savedCustomers.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
            Endereços salvos
          </p>
          <div className="space-y-2.5">
            {savedCustomers.map((c) => {
              const isSelected = activeCustomer?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => fillCustomerData(c)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-brand-50/40 border-brand-500 shadow-2xs'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl mt-0.5 ${
                        isSelected ? 'bg-brand-100 text-brand-600' : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      <Home className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-sm text-stone-900">{c.nome}</p>
                      <p className="text-xs sm:text-sm text-stone-600">
                        {c.endereco.rua}, {c.endereco.numero} - {c.endereco.bairro}
                      </p>
                      {(c.endereco.complemento || c.endereco.referencia) && (
                        <p className="text-xs text-stone-400">
                          {[c.endereco.complemento, c.endereco.referencia]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 mt-1">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Formulário de Edição / Novo Cadastro */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="cli-nome" className="block text-sm font-semibold text-stone-700 mb-1">
              Nome completo *
            </label>
            <input
              id="cli-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: João Silva"
              aria-invalid={!!errors.nome}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                errors.nome ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
              }`}
            />
            {errors.nome && <p className="text-xs text-red-600 mt-1">{errors.nome}</p>}
          </div>

          <div>
            <label htmlFor="cli-telefone" className="block text-sm font-semibold text-stone-700 mb-1">
              Telefone / WhatsApp *
            </label>
            <input
              id="cli-telefone"
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(formatPhone(e.target.value))}
              placeholder="(83) 98888-7777"
              aria-invalid={!!errors.telefone}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                errors.telefone ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
              }`}
            />
            {errors.telefone && <p className="text-xs text-red-600 mt-1">{errors.telefone}</p>}
          </div>

          <div>
            <label htmlFor="cli-email" className="block text-sm font-semibold text-stone-700 mb-1">
              E-mail *
            </label>
            <input
              id="cli-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="joao.silva@email.com"
              aria-invalid={!!errors.email}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                errors.email ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
              }`}
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>
        </div>

        <div className="pt-2 border-t border-stone-100">
          <h2 className="text-sm font-bold text-stone-800 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-brand-600" />
            Dados do Endereço
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="cli-rua" className="block text-sm font-semibold text-stone-700 mb-1">
                Rua / Avenida *
              </label>
              <input
                id="cli-rua"
                type="text"
                value={rua}
                onChange={(e) => setRua(e.target.value)}
                placeholder="Ex: Rua das Flores"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                  errors.rua ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
                }`}
              />
              {errors.rua && <p className="text-xs text-red-600 mt-1">{errors.rua}</p>}
            </div>

            <div>
              <label htmlFor="cli-numero" className="block text-sm font-semibold text-stone-700 mb-1">
                Número *
              </label>
              <input
                id="cli-numero"
                type="text"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="Ex: 123"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                  errors.numero ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
                }`}
              />
              {errors.numero && <p className="text-xs text-red-600 mt-1">{errors.numero}</p>}
            </div>

            <div>
              <label htmlFor="cli-bairro" className="block text-sm font-semibold text-stone-700 mb-1">
                Bairro *
              </label>
              <input
                id="cli-bairro"
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex: Centro"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 ${
                  errors.bairro ? 'border-red-500 bg-red-50/40' : 'border-stone-300'
                }`}
              />
              {errors.bairro && <p className="text-xs text-red-600 mt-1">{errors.bairro}</p>}
            </div>

            <div>
              <label htmlFor="cli-comp" className="block text-sm font-semibold text-stone-700 mb-1">
                Complemento
              </label>
              <input
                id="cli-comp"
                type="text"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                placeholder="Apto 101"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>

            <div>
              <label htmlFor="cli-ref" className="block text-sm font-semibold text-stone-700 mb-1">
                Ponto de referência
              </label>
              <input
                id="cli-ref"
                type="text"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                placeholder="Próximo à praça"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold py-3 px-5 rounded-xl shadow-sm transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Salvando...' : 'Salvar Dados de Entrega'}</span>
        </button>
      </form>
    </div>
  );
};